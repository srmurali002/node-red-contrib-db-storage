# Node-RED MongoDB Storage Plugin

A storage plugin for Node-RED that persists flows, credentials, settings, sessions, and library entries to MongoDB.

## Features

- Store all Node-RED data in MongoDB instead of the filesystem
- Separate collections for each entity type (flows, credentials, settings, sessions)
- Configurable collection names
- Support for Node-RED library entries
- High performance with native MongoDB driver

## Installation

```bash
npm install node-red-mongo-storage-plugin
```

## Requirements

- Node.js >= 10.x
- MongoDB >= 3.4
- Node-RED (embedded mode)

## Usage

This plugin requires running Node-RED in embedded mode. See the [Node-RED embedding guide](http://nodered.org/docs/embedding.html) for details.

### Basic Configuration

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

    // MongoDB Storage Plugin Configuration
    storageModule: require('node-red-mongo-storage-plugin'),
    storageModuleOptions: {
        mongoUrl: 'mongodb://localhost:27017',
        database: 'nodered'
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

### Configuration Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `mongoUrl` | string | Yes | MongoDB connection URL |
| `database` | string | Yes | Database name |
| `collectionNames` | object | No | Custom collection names |

### Custom Collection Names

You can customize the collection names used by the plugin:

```javascript
const settings = {
    storageModule: require('node-red-mongo-storage-plugin'),
    storageModuleOptions: {
        mongoUrl: 'mongodb://localhost:27017',
        database: 'nodered',
        collectionNames: {
            flows: 'my-flows',
            credentials: 'my-credentials',
            settings: 'my-settings',
            sessions: 'my-sessions'
        }
    }
};
```

### Default Collection Names

| Entity | Default Collection Name |
|--------|------------------------|
| Flows | `nodered-flows` |
| Credentials | `nodered-credentials` |
| Settings | `nodered-settings` |
| Sessions | `nodered-sessions` |

### Environment Variables

You can use environment variables for configuration:

```javascript
const settings = {
    storageModule: require('node-red-mongo-storage-plugin'),
    storageModuleOptions: {
        mongoUrl: process.env.MONGO_URL || 'mongodb://localhost:27017',
        database: process.env.MONGO_DATABASE || 'nodered'
    }
};
```

## API

The plugin implements the Node-RED storage module interface:

### Methods

- `init(settings)` - Initialize the storage module
- `getFlows()` - Retrieve all flows
- `saveFlows(flows)` - Save flows
- `getCredentials()` - Retrieve credentials
- `saveCredentials(credentials)` - Save credentials
- `getSettings()` - Retrieve settings
- `saveSettings(settings)` - Save settings
- `getSessions()` - Retrieve sessions
- `saveSessions(sessions)` - Save sessions
- `getLibraryEntry(type, path)` - Retrieve a library entry
- `saveLibraryEntry(type, path, meta, body)` - Save a library entry

## Example Application

See the [examples/node-red-app.js](examples/node-red-app.js) for a complete working example.

## Development

### Setup

```bash
git clone https://github.com/srmurali002/node-red-mongo-storage-plugin.git
cd node-red-mongo-storage-plugin
npm install
```

### Running Tests

```bash
npm test
```

Tests use Jest with mocked MongoDB driver. Current coverage: ~95%

### Project Structure

```
node-red-mongo-storage-plugin/
├── index.js              # Main module exports
├── MongoHandler.js       # MongoDB operations
├── constants.js          # Default configuration
├── index.test.js         # Tests for main module
├── MongoHandler.test.js  # Tests for MongoDB handler
├── examples/
│   └── node-red-app.js   # Example application
└── package.json
```

## Changelog

### v0.1.3 (2025)
- Fixed critical bug in `saveOrUpdateByPath()` method
- Fixed unawaited async operations in `saveAll()`
- Replaced deprecated bulk API with `insertMany()`
- Fixed object mutation bug in collection name assignment
- Added comprehensive test suite with Jest
- Updated documentation

### v0.1.2 (2019)
- Added configurable collection names API

### v0.1.1
- Initial release

## Roadmap

- [ ] Support for MongoDB 4.x+ driver
- [ ] Database abstraction layer for other databases
- [ ] Connection pooling configuration
- [ ] Retry logic for connection failures
- [ ] TypeScript definitions
- [ ] Integration tests with real MongoDB

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see the [LICENSE](LICENSE) file for details.

## Credits

Originally created by [Adi Ben Matitiau](https://github.com/adibenmati).

Inspired by [node-red-flows-mongo](https://github.com/freefoote/node-red-flows-mongo) by freefoote.

Continued development and maintenance by [srmurali002](https://github.com/srmurali002).

## Support

If you encounter any issues or have questions, please [open an issue](https://github.com/srmurali002/node-red-mongo-storage-plugin/issues).
