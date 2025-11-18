const DatabaseAdapter = require('./DatabaseAdapter');
const MongoDB = require('mongodb');
const MongoClient = MongoDB.MongoClient;

/**
 * MongoDB adapter for Node-RED storage
 *
 * Configuration:
 * @param {Object} config - Standardized adapter configuration
 * @param {string} config.url - MongoDB connection URL (e.g., 'mongodb://localhost:27017')
 * @param {string} config.database - Database name to use
 */
class MongoAdapter extends DatabaseAdapter {
  constructor(config) {
    super(config);
    // url and databaseName are set by parent class
    this.client = null;
    this.db = null;
  }

  async connect() {
    return new Promise((resolve, reject) => {
      MongoClient.connect(this.url, { useUnifiedTopology: true }, (err, client) => {
        if (err) {
          reject(err);
          return;
        }

        this.client = client;
        this.db = client.db(this.databaseName);
        resolve();
      });
    });
  }

  async close() {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
    }
  }

  async findAll(collectionName) {
    this.validateCollectionName(collectionName);
    return new Promise((resolve, reject) => {
      this.db.collection(collectionName)
        .find({})
        .toArray((err, documents) => {
          if (err) {
            reject(err);
            return;
          }

          if (documents == null) {
            resolve([]);
          } else {
            resolve(documents);
          }
        });
    });
  }

  async saveAll(collectionName, objects) {
    this.validateCollectionName(collectionName);
    this.validateObjectArray(objects);
    await this._dropCollectionIfExists(collectionName);

    if (objects.length > 0) {
      await this.db.collection(collectionName).insertMany(objects);
    }
  }

  async _dropCollectionIfExists(collectionName) {
    const collections = await this.db.listCollections({ name: collectionName }).toArray();

    if (collections.length > 0) {
      await this.db.collection(collectionName).drop();
    }
  }

  async findOneByPath(collectionName, path) {
    this.validateCollectionName(collectionName);
    this.validatePath(path);
    return new Promise((resolve, reject) => {
      this.db.collection(collectionName)
        .findOne({ path: path }, (err, document) => {
          if (err) {
            reject(err);
            return;
          }

          if (document == null) {
            resolve({});
          } else if (document.body) {
            if (typeof document.body === 'string') {
              resolve(JSON.parse(document.body));
            } else {
              resolve(document.body);
            }
          } else {
            resolve({});
          }
        });
    });
  }

  async saveOrUpdateByPath(collectionName, path, meta, body) {
    this.validateCollectionName(collectionName);
    this.validatePath(path);
    return new Promise((resolve, reject) => {
      const document = {
        path: path,
        meta: JSON.stringify(meta),
        body: JSON.stringify(body)
      };

      this.db.collection(collectionName)
        .replaceOne(
          { path: path },
          document,
          { upsert: true },
          (err) => {
            if (err) {
              reject(err);
            } else {
              resolve();
            }
          }
        );
    });
  }
}

module.exports = MongoAdapter;
