const when = require('when');
const Promise = when.promise;
const MongoDB = require('mongodb');
const MongoClient = MongoDB.MongoClient;

let MongoHandler = class MongoHandler {
  constructor(url, databaseName) {
    this.url = url;
    this.dbInstace = null;
    this.client = null;
    this.databaseName = databaseName;
  }

  connect() {
    return Promise((resolve, reject) => {
      MongoClient.connect(this.url, (err, client) => {
        if (err) {
          reject(err);
        }

        this.client = client;
        this.dbInstace = client.db(this.databaseName, {useUnifiedTopology: true });
        resolve();
      });
    })
  }  


  
  findAll(collectionName) {
    return Promise((resolve, reject) => {
      try {   
        this.dbInstace.collection(collectionName)
          .find({}).toArray(function (err, storageDocuments) {
            if (err) {
                reject(err);
            }
            if (storageDocuments == null) {
                resolve({});
            } else {                                
              resolve(storageDocuments);
            }
        });
      } catch (ex) {
        reject(ex);
      }
    });
  }


  saveAll(collectionName, objects) {
    return Promise(async (resolve, reject) => {
      try {
        await this.dropCollectionIfExists(collectionName);

        if(objects.length > 0){
          await this.dbInstace.collection(collectionName).insertMany(objects);
        }

        resolve();
      } catch (ex) {
        reject(ex);
      }
    });
  }

  async dropCollectionIfExists(collectionName){
    let collectionList= await this.dbInstace.listCollections({
      name: collectionName
    }).toArray();

    if(collectionList.length !== 0){
      await this.dbInstace.collection(collectionName).drop();
    }
  }

  findOneByPath(collectionName, path) {
    return Promise((resolve, reject) => {
      try {   
        this.dbInstace.collection(collectionName)
          .findOne({path : path}, function (err, storageDocument) {
            if (err) {
                reject(err);
            }
            if (storageDocument == null) {
                resolve({});
            } else {
                if (storageDocument.body) {
                    if (typeof(storageDocument.body) == "string") {
                        resolve(JSON.parse(storageDocument.body));
                    } else {
                        resolve(storageDocument.body);
                     }
                } else {
                    resolve({});
                }
            }
        });
      } catch (ex) {
        reject(ex);
      }
    });
  }

  saveOrUpdateByPath(collectionName, path, meta, body) {
    return Promise((resolve, reject) => {
      try {
        const storageDocument = {
          path: path,
          meta: JSON.stringify(meta),
          body: JSON.stringify(body)
        };

        this.dbInstace.collection(collectionName)
          .replaceOne(
            { path: path },
            storageDocument,
            { upsert: true },
            function (err, result) {
              if (err) {
                reject(err);
              } else {
                resolve();
              }
            }
          );
      } catch (ex) {
        reject(ex);
      }
    });
  }
};

module.exports = MongoHandler;
