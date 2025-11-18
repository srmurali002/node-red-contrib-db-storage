const constants = require("./constants");
const { AdapterFactory } = require("./adapters");

var settings;
var adapter;

var storageModule = {
    init: function(_settings) {
        settings = _settings;

        // Validate required options
        if (settings.storageModuleOptions == null) {
            throw new Error("storageModuleOptions is required");
        }

        const options = settings.storageModuleOptions;

        // Determine database type and URL
        let dbType, dbUrl, dbName;

        if (options.type) {
            // New configuration format with explicit type
            dbType = options.type;
            dbUrl = options.url;
            dbName = options.database;
        } else if (options.mongoUrl) {
            // Legacy MongoDB configuration for backward compatibility
            dbType = 'mongodb';
            dbUrl = options.mongoUrl;
            dbName = options.database;
        } else if (options.postgresUrl) {
            // PostgreSQL configuration
            dbType = 'postgres';
            dbUrl = options.postgresUrl;
            dbName = options.database;
        } else {
            throw new Error("Database URL is required. Provide 'url' with 'type', or 'mongoUrl'/'postgresUrl'");
        }

        if (!dbUrl) {
            throw new Error("Database URL is required");
        }

        // Extract database name from URL if not provided
        if (!dbName) {
            const dbTypeLower = dbType.toLowerCase();

            // For PostgreSQL and MySQL: extract from connection URL
            // Format: postgresql://user:password@host:port/database or mysql://user:password@host:port/database
            if (dbTypeLower === 'postgres' || dbTypeLower === 'postgresql' || dbTypeLower === 'pg' ||
                dbTypeLower === 'mysql' || dbTypeLower === 'mariadb') {
                const match = dbUrl.match(/\/([^/?]+)(?:\?|$)/);
                if (match && match[1]) {
                    dbName = match[1];
                }
            }
            // For SQLite: use the filename as database name
            else if (dbTypeLower === 'sqlite' || dbTypeLower === 'sqlite3') {
                let filePath = dbUrl;
                if (filePath.startsWith('sqlite://')) {
                    filePath = filePath.replace('sqlite://', '');
                } else if (filePath.startsWith('file://')) {
                    filePath = filePath.replace('file://', '');
                }
                // Extract filename without extension as database name
                const fileName = filePath.split('/').pop();
                dbName = fileName.replace(/\.[^/.]+$/, '') || 'sqlite';
            }
        }

        // Standardized interface requires database name for all adapters
        if (!dbName) {
            throw new Error("Database name is required. Provide 'database' in configuration or include it in the connection URL");
        }

        // Set up collection names
        this.collectionNames = Object.assign({}, constants.DefaultCollectionNames);
        if (options.collectionNames != null) {
            for (let name of Object.keys(options.collectionNames)) {
                this.collectionNames[name] = options.collectionNames[name];
            }
        }

        // Create adapter
        adapter = AdapterFactory.create(dbType, {
            url: dbUrl,
            database: dbName
        });

        return adapter.connect();
    },

    getFlows: function() {
        return adapter.findAll(this.collectionNames.flows);
    },

    saveFlows: function(flows) {
        return adapter.saveAll(this.collectionNames.flows, flows);
    },

    getCredentials: function() {
        return adapter.findAll(this.collectionNames.credentials);
    },

    saveCredentials: function(credentials) {
        return adapter.saveAll(this.collectionNames.credentials, credentials);
    },

    getSettings: function() {
        return adapter.findAll(this.collectionNames.settings);
    },

    saveSettings: function(settings) {
        return adapter.saveAll(this.collectionNames.settings, settings);
    },

    getSessions: function() {
        return adapter.findAll(this.collectionNames.sessions);
    },

    saveSessions: function(sessions) {
        return adapter.saveAll(this.collectionNames.sessions, sessions);
    },

    getLibraryEntry: function(type, path) {
        return adapter.findOneByPath(type, path);
    },

    saveLibraryEntry: function(type, path, meta, body) {
        return adapter.saveOrUpdateByPath(type, path, meta, body);
    },

    close: function() {
        if (adapter) {
            return adapter.close();
        }
        return Promise.resolve();
    }
};

module.exports = storageModule;
