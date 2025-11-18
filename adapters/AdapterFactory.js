const MongoAdapter = require('./MongoAdapter');
const PostgresAdapter = require('./PostgresAdapter');

/**
 * Factory for creating database adapters
 *
 * All adapters use a standardized configuration interface:
 * @typedef {Object} AdapterConfig
 * @property {string} url - Required: Database connection URL
 * @property {string} database - Required: Database name
 */
class AdapterFactory {
  /**
   * Create a database adapter based on the type
   * @param {string} type - The database type ('mongodb', 'postgres')
   * @param {AdapterConfig} config - Standardized configuration for the adapter
   * @returns {DatabaseAdapter} The database adapter instance
   */
  static create(type, config) {
    switch (type.toLowerCase()) {
      case 'mongodb':
      case 'mongo':
        return new MongoAdapter(config);

      case 'postgresql':
      case 'postgres':
      case 'pg':
        return new PostgresAdapter(config);

      default:
        throw new Error(`Unsupported database type: ${type}. Supported types: mongodb, postgres`);
    }
  }

  /**
   * Get list of supported database types
   * @returns {Array<string>} List of supported database types
   */
  static getSupportedTypes() {
    return ['mongodb', 'postgres'];
  }
}

module.exports = AdapterFactory;
