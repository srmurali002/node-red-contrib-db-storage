const MongoHandler = require('./MongoHandler');

// Mock the MongoDB module
jest.mock('mongodb', () => {
  const mockCollection = {
    find: jest.fn(),
    findOne: jest.fn(),
    insertMany: jest.fn(),
    replaceOne: jest.fn(),
    drop: jest.fn()
  };

  const mockDb = {
    collection: jest.fn(() => mockCollection),
    listCollections: jest.fn()
  };

  const mockClient = {
    db: jest.fn(() => mockDb)
  };

  return {
    MongoClient: {
      connect: jest.fn((url, callback) => callback(null, mockClient))
    }
  };
});

describe('MongoHandler', () => {
  let mongoHandler;
  let mockCollection;
  let mockDb;

  beforeEach(() => {
    jest.clearAllMocks();
    mongoHandler = new MongoHandler('mongodb://localhost:27017', 'testdb');

    // Get references to mocks after connection
    const MongoDB = require('mongodb');
    mockDb = MongoDB.MongoClient.connect.mock.results[0]?.value?.db?.() || {
      collection: jest.fn(),
      listCollections: jest.fn()
    };
  });

  describe('constructor', () => {
    it('should initialize with url and database name', () => {
      const handler = new MongoHandler('mongodb://test:27017', 'mydb');
      expect(handler.url).toBe('mongodb://test:27017');
      expect(handler.databaseName).toBe('mydb');
      expect(handler.dbInstace).toBeNull();
      expect(handler.client).toBeNull();
    });
  });

  describe('connect', () => {
    it('should connect to MongoDB successfully', async () => {
      await mongoHandler.connect();

      const MongoDB = require('mongodb');
      expect(MongoDB.MongoClient.connect).toHaveBeenCalledWith(
        'mongodb://localhost:27017',
        expect.any(Function)
      );
      expect(mongoHandler.client).not.toBeNull();
      expect(mongoHandler.dbInstace).not.toBeNull();
    });

    it('should reject on connection error', async () => {
      const MongoDB = require('mongodb');
      MongoDB.MongoClient.connect.mockImplementationOnce((url, callback) => {
        callback(new Error('Connection failed'), null);
      });

      const handler = new MongoHandler('mongodb://localhost:27017', 'testdb');
      await expect(handler.connect()).rejects.toThrow('Connection failed');
    });
  });

  describe('findAll', () => {
    beforeEach(async () => {
      await mongoHandler.connect();
    });

    it('should return all documents from collection', async () => {
      const mockDocs = [{ id: 1, name: 'doc1' }, { id: 2, name: 'doc2' }];

      mongoHandler.dbInstace.collection.mockReturnValue({
        find: jest.fn().mockReturnValue({
          toArray: jest.fn((callback) => callback(null, mockDocs))
        })
      });

      const result = await mongoHandler.findAll('test-collection');
      expect(result).toEqual(mockDocs);
      expect(mongoHandler.dbInstace.collection).toHaveBeenCalledWith('test-collection');
    });

    it('should return empty object when no documents found', async () => {
      mongoHandler.dbInstace.collection.mockReturnValue({
        find: jest.fn().mockReturnValue({
          toArray: jest.fn((callback) => callback(null, null))
        })
      });

      const result = await mongoHandler.findAll('test-collection');
      expect(result).toEqual({});
    });

    it('should reject on error', async () => {
      mongoHandler.dbInstace.collection.mockReturnValue({
        find: jest.fn().mockReturnValue({
          toArray: jest.fn((callback) => callback(new Error('Find failed'), null))
        })
      });

      await expect(mongoHandler.findAll('test-collection')).rejects.toThrow('Find failed');
    });
  });

  describe('saveAll', () => {
    beforeEach(async () => {
      await mongoHandler.connect();

      // Mock listCollections
      mongoHandler.dbInstace.listCollections = jest.fn().mockReturnValue({
        toArray: jest.fn().mockResolvedValue([])
      });
    });

    it('should save all objects to collection', async () => {
      const mockInsertMany = jest.fn().mockResolvedValue({ insertedCount: 2 });
      mongoHandler.dbInstace.collection.mockReturnValue({
        insertMany: mockInsertMany,
        drop: jest.fn().mockResolvedValue(true)
      });

      const objects = [{ id: 1 }, { id: 2 }];
      await mongoHandler.saveAll('test-collection', objects);

      expect(mockInsertMany).toHaveBeenCalledWith(objects);
    });

    it('should not insert when objects array is empty', async () => {
      const mockInsertMany = jest.fn();
      mongoHandler.dbInstace.collection.mockReturnValue({
        insertMany: mockInsertMany,
        drop: jest.fn().mockResolvedValue(true)
      });

      await mongoHandler.saveAll('test-collection', []);

      expect(mockInsertMany).not.toHaveBeenCalled();
    });

    it('should drop existing collection before saving', async () => {
      // Mock existing collection
      mongoHandler.dbInstace.listCollections = jest.fn().mockReturnValue({
        toArray: jest.fn().mockResolvedValue([{ name: 'test-collection' }])
      });

      const mockDrop = jest.fn().mockResolvedValue(true);
      const mockInsertMany = jest.fn().mockResolvedValue({ insertedCount: 1 });

      mongoHandler.dbInstace.collection.mockReturnValue({
        insertMany: mockInsertMany,
        drop: mockDrop
      });

      await mongoHandler.saveAll('test-collection', [{ id: 1 }]);

      expect(mockDrop).toHaveBeenCalled();
    });
  });

  describe('dropCollectionIfExists', () => {
    beforeEach(async () => {
      await mongoHandler.connect();
    });

    it('should drop collection when it exists', async () => {
      const mockDrop = jest.fn().mockResolvedValue(true);

      mongoHandler.dbInstace.listCollections = jest.fn().mockReturnValue({
        toArray: jest.fn().mockResolvedValue([{ name: 'existing-collection' }])
      });

      mongoHandler.dbInstace.collection.mockReturnValue({
        drop: mockDrop
      });

      await mongoHandler.dropCollectionIfExists('existing-collection');

      expect(mockDrop).toHaveBeenCalled();
    });

    it('should not drop collection when it does not exist', async () => {
      const mockDrop = jest.fn();

      mongoHandler.dbInstace.listCollections = jest.fn().mockReturnValue({
        toArray: jest.fn().mockResolvedValue([])
      });

      mongoHandler.dbInstace.collection.mockReturnValue({
        drop: mockDrop
      });

      await mongoHandler.dropCollectionIfExists('non-existing-collection');

      expect(mockDrop).not.toHaveBeenCalled();
    });
  });

  describe('findOneByPath', () => {
    beforeEach(async () => {
      await mongoHandler.connect();
    });

    it('should find document by path and return body', async () => {
      const mockDoc = {
        path: '/test/path',
        body: '{"key": "value"}'
      };

      mongoHandler.dbInstace.collection.mockReturnValue({
        findOne: jest.fn((query, callback) => callback(null, mockDoc))
      });

      const result = await mongoHandler.findOneByPath('test-collection', '/test/path');
      expect(result).toEqual({ key: 'value' });
    });

    it('should return body object directly if not a string', async () => {
      const mockDoc = {
        path: '/test/path',
        body: { key: 'value' }
      };

      mongoHandler.dbInstace.collection.mockReturnValue({
        findOne: jest.fn((query, callback) => callback(null, mockDoc))
      });

      const result = await mongoHandler.findOneByPath('test-collection', '/test/path');
      expect(result).toEqual({ key: 'value' });
    });

    it('should return empty object when document not found', async () => {
      mongoHandler.dbInstace.collection.mockReturnValue({
        findOne: jest.fn((query, callback) => callback(null, null))
      });

      const result = await mongoHandler.findOneByPath('test-collection', '/nonexistent');
      expect(result).toEqual({});
    });

    it('should return empty object when document has no body', async () => {
      const mockDoc = { path: '/test/path' };

      mongoHandler.dbInstace.collection.mockReturnValue({
        findOne: jest.fn((query, callback) => callback(null, mockDoc))
      });

      const result = await mongoHandler.findOneByPath('test-collection', '/test/path');
      expect(result).toEqual({});
    });

    it('should reject on error', async () => {
      mongoHandler.dbInstace.collection.mockReturnValue({
        findOne: jest.fn((query, callback) => callback(new Error('Find failed'), null))
      });

      await expect(mongoHandler.findOneByPath('test-collection', '/test'))
        .rejects.toThrow('Find failed');
    });
  });

  describe('saveOrUpdateByPath', () => {
    beforeEach(async () => {
      await mongoHandler.connect();
    });

    it('should upsert document with path, meta and body', async () => {
      const mockReplaceOne = jest.fn((query, doc, options, callback) => {
        callback(null, { modifiedCount: 1 });
      });

      mongoHandler.dbInstace.collection.mockReturnValue({
        replaceOne: mockReplaceOne
      });

      await mongoHandler.saveOrUpdateByPath(
        'test-collection',
        '/test/path',
        { type: 'test' },
        { content: 'data' }
      );

      expect(mockReplaceOne).toHaveBeenCalledWith(
        { path: '/test/path' },
        {
          path: '/test/path',
          meta: JSON.stringify({ type: 'test' }),
          body: JSON.stringify({ content: 'data' })
        },
        { upsert: true },
        expect.any(Function)
      );
    });

    it('should reject on error', async () => {
      mongoHandler.dbInstace.collection.mockReturnValue({
        replaceOne: jest.fn((query, doc, options, callback) => {
          callback(new Error('Replace failed'), null);
        })
      });

      await expect(
        mongoHandler.saveOrUpdateByPath('test-collection', '/test', {}, {})
      ).rejects.toThrow('Replace failed');
    });
  });
});
