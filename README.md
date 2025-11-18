# Node-RED Storage Plugin

A flexible storage plugin for Node-RED that supports multiple database backends including MongoDB and PostgreSQL.

## Features

- **Multi-database support**: MongoDB, PostgreSQL (more coming soon)
- Store all Node-RED data in your preferred database
- Separate collections/tables for each entity type
- Configurable collection/table names
- Support for Node-RED library entries
- Backward compatible with existing MongoDB configurations
- Easy to extend with custom database adapters

## Installation

```bash
npm install node-red-contrib-db-storage
```

### Database-specific dependencies

**MongoDB** (included by default):
```bash
# MongoDB driver is included
```

**PostgreSQL**:
```bash
npm install pg
```

## Requirements

- Node.js >= 10.x
- Node-RED (embedded mode)
- MongoDB >= 3.4 or PostgreSQL >= 9.6

## Quick Start

### MongoDB Configuration

```javascript
const settings = {
    storageModule: require('node-red-contrib-db-storage'),
    storageModuleOptions: {
        type: 'mongodb',
        url: 'mongodb://localhost:27017',
        database: 'nodered'
    }
};
```

### PostgreSQL Configuration

```javascript
const settings = {
    storageModule: require('node-red-contrib-db-storage'),
    storageModuleOptions: {
        type: 'postgres',
        url: 'postgresql://user:password@localhost:5432/nodered'
    }
};
```

## Usage

This plugin requires running Node-RED in embedded mode. See the [Node-RED embedding guide](http://nodered.org/docs/embedding.html) for details.

### Complete Example

```javascript
const http = require('http');
const express = require('express');
const RED = require('node-red');

const app = express();
const server = http.createServer(app);

const settings = {
    httpAdminRoot: '/red',
    httpNodeRoot: '/api',
    userDir: './user',

    // Storage Plugin Configuration
    storageModule: require('node-red-contrib-db-storage'),
    storageModuleOptions: {
        type: 'mongodb',  // or 'postgres'
        url: 'mongodb://localhost:27017',
        database: 'nodered',

        // Optional: custom collection/table names
        collectionNames: {
            flows: 'my-flows',
            credentials: 'my-credentials',
            settings: 'my-settings',
            sessions: 'my-sessions'
        }
    }
};

RED.init(server, settings);

app.use(settings.httpAdminRoot, RED.httpAdmin);
app.use(settings.httpNodeRoot, RED.httpNode);

server.listen(8000, () => {
    console.log('Node-RED server running on port 8000');
});

RED.start();
```

## Configuration Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `type` | string | Yes* | Database type: `'mongodb'`, `'postgres'` |
| `url` | string | Yes | Database connection URL |
| `database` | string | Yes** | Database name (required for MongoDB) |
| `collectionNames` | object | No | Custom collection/table names |

*For backward compatibility, `mongoUrl` or `postgresUrl` can be used instead of `type` + `url`

**Database name is embedded in the URL for PostgreSQL

### Legacy Configuration (Backward Compatible)

```javascript
// Old MongoDB configuration still works
storageModuleOptions: {
    mongoUrl: 'mongodb://localhost:27017',
    database: 'nodered'
}
```

### Environment Variables

```javascript
const settings = {
    storageModule: require('node-red-contrib-db-storage'),
    storageModuleOptions: {
        type: process.env.DB_TYPE || 'mongodb',
        url: process.env.DATABASE_URL || 'mongodb://localhost:27017',
        database: process.env.DB_NAME || 'nodered'
    }
};
```

### Default Collection/Table Names

| Entity | Default Name |
|--------|-------------|
| Flows | `nodered-flows` |
| Credentials | `nodered-credentials` |
| Settings | `nodered-settings` |
| Sessions | `nodered-sessions` |

## API

The plugin implements the Node-RED storage module interface:

- `init(settings)` - Initialize the storage module
- `getFlows()` / `saveFlows(flows)` - Manage flows
- `getCredentials()` / `saveCredentials(credentials)` - Manage credentials
- `getSettings()` / `saveSettings(settings)` - Manage settings
- `getSessions()` / `saveSessions(sessions)` - Manage sessions
- `getLibraryEntry(type, path)` / `saveLibraryEntry(type, path, meta, body)` - Manage library entries
- `close()` - Close database connection

## Creating Custom Adapters

You can create your own database adapter by extending the `DatabaseAdapter` class:

```javascript
const { DatabaseAdapter } = require('node-red-contrib-db-storage/adapters');

class MyCustomAdapter extends DatabaseAdapter {
    async connect() {
        // Connect to your database
    }

    async close() {
        // Close connection
    }

    async findAll(collectionName) {
        // Return all documents
    }

    async saveAll(collectionName, objects) {
        // Save all objects (replace existing)
    }

    async findOneByPath(collectionName, path) {
        // Find by path
    }

    async saveOrUpdateByPath(collectionName, path, meta, body) {
        // Upsert by path
    }
}
```

## Development

### Setup

```bash
git clone https://github.com/srmurali002/node-red-contrib-db-storage.git
cd node-red-storage-plugin
npm install
```

### Running Tests

```bash
npm test
```

### Project Structure

```
node-red-contrib-db-storage/
├── index.js                    # Main module
├── constants.js                # Default configuration
├── adapters/
│   ├── index.js               # Adapter exports
│   ├── DatabaseAdapter.js     # Base adapter class
│   ├── AdapterFactory.js      # Adapter factory
│   ├── MongoAdapter.js        # MongoDB implementation
│   └── PostgresAdapter.js     # PostgreSQL implementation
├── examples/
│   └── node-red-app.js        # Example application
└── package.json
```

## Changelog

### v0.2.0 (2025)
- **Breaking**: Restructured to support multiple databases
- Added PostgreSQL adapter
- Added database adapter abstraction layer
- Added AdapterFactory for creating adapters
- Backward compatible with existing MongoDB configurations
- Improved error handling and validation
- Comprehensive test suite

### v0.1.3 (2025)
- Fixed critical bugs in MongoDB operations
- Added unit tests

### v0.1.2 (2019)
- Added configurable collection names

## Roadmap

- [ ] MySQL/MariaDB adapter
- [ ] SQLite adapter
- [ ] Redis adapter (for sessions)
- [ ] Connection pooling configuration
- [ ] Retry logic for connection failures
- [ ] TypeScript definitions
- [ ] Integration tests

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Adding a New Database Adapter

1. Create a new adapter file in `adapters/` extending `DatabaseAdapter`
2. Add it to `AdapterFactory.js`
3. Export it from `adapters/index.js`
4. Add tests in `adapters/YourAdapter.test.js`
5. Update documentation

## License

MIT License - see the [LICENSE](LICENSE) file for details.

## Credits

Originally created by [Adi Ben Matitiau](https://github.com/adibenmati).

Inspired by [node-red-flows-mongo](https://github.com/freefoote/node-red-flows-mongo).

Multi-database support and continued development by [srmurali002](https://github.com/srmurali002).

## Support

If you encounter any issues or have questions, please [open an issue](https://github.com/srmurali002/node-red-contrib-db-storage/issues).
