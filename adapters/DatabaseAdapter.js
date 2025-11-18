/**
 * Base DatabaseAdapter class that defines the interface for all database adapters.
 * All database-specific adapters must extend this class and implement all methods.
 */
class DatabaseAdapter {
  constructor(config) {
    if (new.target === DatabaseAdapter) {
      throw new Error('DatabaseAdapter is an abstract class and cannot be instantiated directly');
    }
    this.config = config;
  }

  /**
   * Connect to the database
   * @returns {Promise<void>}
   */
  async connect() {
    throw new Error('Method connect() must be implemented');
  }

  /**
   * Close the database connection
   * @returns {Promise<void>}
   */
  async close() {
    throw new Error('Method close() must be implemented');
  }

  /**
   * Find all documents/rows in a collection/table
   * @param {string} collectionName - The collection/table name
   * @returns {Promise<Array>} Array of documents/rows
   */
  async findAll(collectionName) {
    throw new Error('Method findAll() must be implemented');
  }

  /**
   * Save all objects to a collection/table (replaces existing data)
   * @param {string} collectionName - The collection/table name
   * @param {Array} objects - Array of objects to save
   * @returns {Promise<void>}
   */
  async saveAll(collectionName, objects) {
    throw new Error('Method saveAll() must be implemented');
  }

  /**
   * Find a single document/row by path
   * @param {string} collectionName - The collection/table name
   * @param {string} path - The path to search for
   * @returns {Promise<Object>} The document body or empty object
   */
  async findOneByPath(collectionName, path) {
    throw new Error('Method findOneByPath() must be implemented');
  }

  /**
   * Save or update a document/row by path (upsert)
   * @param {string} collectionName - The collection/table name
   * @param {string} path - The path identifier
   * @param {Object} meta - Metadata object
   * @param {*} body - The body content
   * @returns {Promise<void>}
   */
  async saveOrUpdateByPath(collectionName, path, meta, body) {
    throw new Error('Method saveOrUpdateByPath() must be implemented');
  }
}

module.exports = DatabaseAdapter;
