#!/usr/bin/env node

import { readdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { spawn } from 'child_process';

const MIGRATIONS_DIR = 'migrations';

/**
 * Execute a command and return a promise
 */
function execCommand(command, args) {
  return new Promise((resolve, reject) => {
    const process = spawn(command, args, { stdio: 'inherit' });
    
    process.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });
    
    process.on('error', reject);
  });
}

/**
 * Get applied migrations from the database
 */
async function getAppliedMigrations(isLocal = false) {
  try {
    const args = ['d1', 'execute', 'data'];
    if (isLocal) args.push('--local');
    args.push('--command', 'SELECT version FROM schema_migrations ORDER BY version');
    
    const process = spawn('wrangler', args, { stdio: 'pipe' });
    
    let output = '';
    process.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    return new Promise((resolve) => {
      process.on('close', () => {
        // Parse wrangler output to extract migration versions
        const lines = output.split('\n');
        const migrations = [];
        let inResults = false;
        
        for (const line of lines) {
          if (line.includes('Results')) {
            inResults = true;
            continue;
          }
          if (inResults && line.trim() && !line.includes('─') && !line.includes('│')) {
            const version = line.trim().replace(/│/g, '').trim();
            if (version && version !== 'version') {
              migrations.push(version);
            }
          }
        }
        
        resolve(migrations);
      });
    });
  } catch (error) {
    // If table doesn't exist yet, return empty array
    return [];
  }
}

/**
 * Get all migration files
 */
async function getMigrationFiles() {
  try {
    const files = await readdir(MIGRATIONS_DIR);
    return files
      .filter(file => file.endsWith('.sql'))
      .sort();
  } catch (error) {
    console.error('Error reading migrations directory:', error);
    return [];
  }
}

/**
 * Apply a migration file
 */
async function applyMigration(filename, isLocal = false) {
  const filepath = join(MIGRATIONS_DIR, filename);
  
  console.log(`Applying migration: ${filename}`);
  
  const args = ['d1', 'execute', 'data'];
  if (isLocal) args.push('--local');
  args.push('--file', filepath);
  
  await execCommand('wrangler', args);
  console.log(`✅ Applied: ${filename}`);
}

/**
 * Main migration runner
 */
async function runMigrations() {
  const args = process.argv.slice(2);
  const isLocal = args.includes('--local');
  const environment = isLocal ? 'local' : 'production';
  
  console.log(`🗄️  Running migrations for ${environment} database...`);
  
  try {
    // Get all migration files
    const migrationFiles = await getMigrationFiles();
    if (migrationFiles.length === 0) {
      console.log('No migration files found.');
      return;
    }
    
    // Get applied migrations
    const appliedMigrations = await getAppliedMigrations(isLocal);
    
    // Find pending migrations
    const pendingMigrations = migrationFiles.filter(file => {
      const version = file.replace('.sql', '');
      return !appliedMigrations.includes(version);
    });
    
    if (pendingMigrations.length === 0) {
      console.log('✅ All migrations are up to date.');
      return;
    }
    
    console.log(`📋 Found ${pendingMigrations.length} pending migration(s):`);
    pendingMigrations.forEach(file => console.log(`   - ${file}`));
    console.log('');
    
    // Apply pending migrations
    for (const file of pendingMigrations) {
      await applyMigration(file, isLocal);
    }
    
    console.log(`🎉 Successfully applied ${pendingMigrations.length} migration(s).`);
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

/**
 * Create a new migration file
 */
async function createMigration() {
  const args = process.argv.slice(3); // Skip 'create' command
  const migrationName = args[0];
  
  if (!migrationName) {
    console.error('Usage: npm run db:create <migration_name>');
    console.error('Example: npm run db:create add_user_settings');
    process.exit(1);
  }
  
  // Generate timestamp
  const timestamp = new Date().toISOString()
    .replace(/[-:]/g, '')
    .replace(/\..+/, '')
    .replace('T', '_');
  
  const filename = `${timestamp}_${migrationName}.sql`;
  const filepath = join(MIGRATIONS_DIR, filename);
  
  const template = `-- Migration: ${filename}
-- Description: ${migrationName.replace(/_/g, ' ')}
-- Created: ${new Date().toISOString()}

-- Add your SQL commands here
-- Example:
-- ALTER TABLE webhooks ADD COLUMN new_field TEXT;

-- Record this migration as applied
INSERT OR REPLACE INTO schema_migrations (version, applied_at) 
VALUES ('${filename.replace('.sql', '')}', strftime('%s', 'now') * 1000);
`;

  try {
    await writeFile(filepath, template);
    console.log(`📝 Created migration: ${filename}`);
    console.log(`📂 Location: ${filepath}`);
  } catch (error) {
    console.error('❌ Failed to create migration:', error.message);
    process.exit(1);
  }
}

// Handle commands
const command = process.argv[2];

if (command === 'create') {
  createMigration();
} else {
  runMigrations();
}