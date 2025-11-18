const MongoAdapter = require('./MongoAdapter');
const PostgresAdapter = require('./PostgresAdapter');
const MySQLAdapter = require('./MySQLAdapter');
const SQLiteAdapter = require('./SQLiteAdapter');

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
   * @param {string} type - The database type ('mongodb', 'postgres', 'mysql', 'sqlite')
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

      case 'mysql':
      case 'mariadb':
        return new MySQLAdapter(config);

      case 'sqlite':
      case 'sqlite3':
        return new SQLiteAdapter(config);

      default:
        throw new Error(`Unsupported database type: ${type}. Supported types: mongodb, postgres, mysql, sqlite`);
    }
  }

  /**
   * Get list of supported database types
   * @returns {Array<string>} List of supported database types
   */
  static getSupportedTypes() {
    return ['mongodb', 'postgres', 'mysql', 'sqlite'];
  }
}

module.exports = AdapterFactory;
