const constants = require("./constants");
const { AdapterFactory } = require("./adapters");
const { UrlParser } = require("./utils");

/**
 * Storage module for Node-RED with pluggable database backends.
 * Encapsulates adapter and settings state within the module closure.
 */
var storageModule = (function() {
    // Private state encapsulated in closure
    let _settings = null;
    let _adapter = null;
    let _collectionNames = null;

    /**
     * Parse configuration options and extract database connection details
     * @param {Object} options - Storage module options
     * @returns {Object} Parsed configuration with dbType, dbUrl, dbName
     */
    function parseConfiguration(options) {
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
            dbName = UrlParser.extractDatabaseName(dbType, dbUrl);
        }

        // Standardized interface requires database name for all adapters
        if (!dbName) {
            throw new Error("Database name is required. Provide 'database' in configuration or include it in the connection URL");
        }

        return { dbType, dbUrl, dbName };
    }

    /**
     * Initialize collection names from configuration
     * @param {Object} options - Storage module options
     * @returns {Object} Collection names mapping
     */
    function initializeCollectionNames(options) {
        const collectionNames = Object.assign({}, constants.DefaultCollectionNames);
        if (options.collectionNames != null) {
            for (let name of Object.keys(options.collectionNames)) {
                collectionNames[name] = options.collectionNames[name];
            }
        }
        return collectionNames;
    }

    return {
        init: function(settings) {
            _settings = settings;

            // Validate required options
            if (_settings.storageModuleOptions == null) {
                throw new Error("storageModuleOptions is required");
            }

            const options = _settings.storageModuleOptions;

            // Parse configuration
            const { dbType, dbUrl, dbName } = parseConfiguration(options);

            // Set up collection names
            _collectionNames = initializeCollectionNames(options);

            // Create adapter
            _adapter = AdapterFactory.create(dbType, {
                url: dbUrl,
                database: dbName
            });

            return _adapter.connect();
        },

        // Expose collection names for external access
        get collectionNames() {
            return _collectionNames;
        },

        getFlows: function() {
            return _adapter.findAll(_collectionNames.flows);
        },

        saveFlows: function(flows) {
            return _adapter.saveAll(_collectionNames.flows, flows);
        },

        getCredentials: function() {
            return _adapter.findAll(_collectionNames.credentials);
        },

        saveCredentials: function(credentials) {
            return _adapter.saveAll(_collectionNames.credentials, credentials);
        },

        getSettings: function() {
            return _adapter.findAll(_collectionNames.settings);
        },

        saveSettings: function(settings) {
            return _adapter.saveAll(_collectionNames.settings, settings);
        },

        getSessions: function() {
            return _adapter.findAll(_collectionNames.sessions);
        },

        saveSessions: function(sessions) {
            return _adapter.saveAll(_collectionNames.sessions, sessions);
        },

        getLibraryEntry: function(type, path) {
            return _adapter.findOneByPath(type, path);
        },

        saveLibraryEntry: function(type, path, meta, body) {
            return _adapter.saveOrUpdateByPath(type, path, meta, body);
        },

        close: function() {
            if (_adapter) {
                return _adapter.close();
            }
            return Promise.resolve();
        }
    };
})();

module.exports = storageModule;
