# 🪝 Open Hook

A modern open source webhook receiver and request inspection tool built on Cloudflare Workers. Create instant webhook URLs, capture HTTP requests in real-time, and debug API integrations without any signup required.

## ✨ Features

- **🚀 Instant Webhook Creation** - Generate webhook URLs immediately, no registration needed
- **📡 Real-time Request Capture** - View HTTP requests as they arrive with WebSocket updates
- **🔍 Detailed Request Inspection** - Examine headers, body, query parameters, and metadata
- **📱 Responsive Design** - Works seamlessly on desktop and mobile devices
- **💾 Local Storage** - Remember your webhooks across browser sessions
- **🔄 Auto-cleanup** - Webhooks automatically expire after 30 days
- **⚡ Global Edge Deployment** - Powered by Cloudflare Workers for worldwide performance
- **🗄️ Serverless Database** - Uses Cloudflare D1 for reliable data storage

## 🎯 Use Cases

- **API Development** - Test webhooks during development
- **Third-party Integration** - Debug callbacks from external services
- **CI/CD Pipelines** - Monitor deployment notifications
- **Payment Processing** - Inspect payment gateway webhooks
- **IoT & Automation** - Capture device status updates
- **Educational** - Learn about HTTP requests and webhook patterns

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [Cloudflare account](https://cloudflare.com) (free tier works)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/bukanbapakbiasa/open-hook.git
   cd open-hook
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Cloudflare**
   ```bash
   # Copy the example configuration
   cp wrangler.example.toml wrangler.toml
   
   # Create a new D1 database
   wrangler d1 create open-hook-db
   
   # Update wrangler.toml with your database ID (from the output above)
   ```

4. **Set up the database**
   ```bash
   # Create the local database and run migrations
   npm run db:migrate
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

6. **Build frontend** (in another terminal)
   ```bash
   npm run build:frontend
   ```

7. **Open your browser**
   ```
   http://localhost:8787
   ```

### Production Deployment

1. **Configure production database**
   ```bash
   # Create production D1 database
   wrangler d1 create open-hook-prod
   
   # Update wrangler.toml with production database ID
   ```

2. **Run production migrations**
   ```bash
   npm run db:migrate:prod
   ```

3. **Deploy to Cloudflare Workers**
   ```bash
   npm run deploy
   ```

## 📖 How It Works

1. **Create a Webhook** - Click "Create Webhook" and give it a name
2. **Get Your URL** - Copy the generated webhook URL (e.g., `https://your-domain.com/w/abc123`)
3. **Send Requests** - Use the URL in your applications, services, or testing tools
4. **View Requests** - Watch requests appear in real-time on the dashboard
5. **Inspect Details** - Click "Expand" to see headers, body, and metadata

## 🏗️ Project Structure

```
open-hook/
├── src/
│   ├── index.ts              # Main Cloudflare Worker entry point
│   ├── routes/
│   │   ├── api.ts           # REST API endpoints
│   │   └── webhooks.ts      # Webhook receiver routes
│   ├── services/
│   │   ├── webhookService.ts # Webhook CRUD operations
│   │   ├── requestService.ts # Request logging
│   │   └── cleanupService.ts # Auto-cleanup service
│   ├── frontend/            # React frontend components
│   └── types/               # TypeScript type definitions
├── migrations/              # Database schema migrations
├── public/                  # Static frontend assets
├── wrangler.toml           # Cloudflare Workers configuration
└── package.json
```

## 🔧 Configuration

### Wrangler Configuration

1. **Copy the example file:**
   ```bash
   cp wrangler.example.toml wrangler.toml
   ```

2. **Create your D1 database:**
   ```bash
   wrangler d1 create your-database-name
   ```

3. **Update wrangler.toml** with your database details:
   ```toml
   [[d1_databases]]
   binding = "data"
   database_name = "your-database-name"
   database_id = "your-database-id-from-step-2"
   ```

### Environment Variables

- `ENVIRONMENT` - Set to "production" for production deployment

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev                 # Start Wrangler dev server
npm run build              # Build TypeScript
npm run type-check         # Run TypeScript checks

# Frontend
npm run dev:frontend       # Start Vite dev server
npm run build:frontend     # Build React frontend

# Database
npm run db:setup:dev         # Run migrations locally
npm run db:setup:prod    # Run migrations in production

# Deployment
npm run deploy             # Deploy to Cloudflare Workers
```

### Database Migrations

The project uses SQL migrations stored in the `migrations/` directory:

```bash
# Create new migration
touch migrations/$(date +%Y%m%d_%H%M%S)_description.sql

# Run locally
npm run db:migrate

# Run in production
npm run db:migrate:prod
```

### Tech Stack

- **Runtime**: [Cloudflare Workers](https://workers.cloudflare.com/)
- **Framework**: [Hono](https://hono.dev/) - Fast web framework
- **Database**: [Cloudflare D1](https://developers.cloudflare.com/d1/) - Serverless SQLite
- **Frontend**: [React](https://react.dev/) + [TypeScript](https://typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Real-time**: WebSockets for live updates

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and add tests
4. Run tests: `npm test`
5. Run type checks: `npm run type-check`
6. Commit changes: `git commit -m "Add amazing feature"`
7. Push to branch: `git push origin feature/amazing-feature`
8. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Cloudflare](https://cloudflare.com) for the amazing Workers platform
- [Hono](https://hono.dev) for the lightweight web framework
- [React](https://react.dev) and [Vite](https://vitejs.dev) for the frontend tooling

## 📧 Support

- 🐛 **Bug Reports**: [GitHub Issues](https://github.com/bukanbapakbiasa/open-hook/issues)
- 💡 **Feature Requests**: [GitHub Discussions](https://github.com/bukanbapakbiasa/open-hook/discussions)
- 📖 **Documentation**: [Wiki](https://github.com/bukanbapakbiasa/open-hook/wiki)

## 🗺️ Roadmap

- [ ] User authentication and webhook ownership
- [ ] Request filtering and search
- [ ] Export functionality (JSON, CSV, HAR)
- [ ] Webhook forwarding to other URLs
- [ ] Custom response configuration
- [ ] Request replay functionality
- [ ] API documentation generation
- [ ] Team collaboration features

---

**Made with ❤️ by the open source community**