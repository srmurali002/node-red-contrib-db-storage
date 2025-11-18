const storageModule = require('./index');
const constants = require('./constants');

// Mock the MongoHandler
jest.mock('./MongoHandler', () => {
  return jest.fn().mockImplementation(() => ({
    connect: jest.fn().mockResolvedValue(),
    findAll: jest.fn().mockResolvedValue([]),
    saveAll: jest.fn().mockResolvedValue(),
    findOneByPath: jest.fn().mockResolvedValue({}),
    saveOrUpdateByPath: jest.fn().mockResolvedValue()
  }));
});

const MongoHandler = require('./MongoHandler');

describe('Storage Module', () => {
  let mockMongoHandler;

  beforeEach(() => {
    jest.clearAllMocks();

    // Create a fresh mock instance for each test
    mockMongoHandler = {
      connect: jest.fn().mockResolvedValue(),
      findAll: jest.fn().mockResolvedValue([]),
      saveAll: jest.fn().mockResolvedValue(),
      findOneByPath: jest.fn().mockResolvedValue({}),
      saveOrUpdateByPath: jest.fn().mockResolvedValue()
    };

    MongoHandler.mockImplementation(() => mockMongoHandler);
  });

  describe('init', () => {
    it('should initialize with valid settings', async () => {
      const settings = {
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      };

      await storageModule.init(settings);

      expect(MongoHandler).toHaveBeenCalledWith(
        'mongodb://localhost:27017',
        'testdb'
      );
      expect(mockMongoHandler.connect).toHaveBeenCalled();
    });

    it('should throw error when storageModuleOptions is null', () => {
      const settings = { storageModuleOptions: null };

      expect(() => storageModule.init(settings)).toThrow(
        "mongo storage module's required parameters are not defined"
      );
    });

    it('should throw error when mongoUrl is missing', () => {
      const settings = {
        storageModuleOptions: {
          database: 'testdb'
        }
      };

      expect(() => storageModule.init(settings)).toThrow(
        "mongo storage module's required parameters are not defined"
      );
    });

    it('should throw error when database is missing', () => {
      const settings = {
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017'
        }
      };

      expect(() => storageModule.init(settings)).toThrow(
        "mongo storage module's required parameters are not defined"
      );
    });

    it('should use default collection names', async () => {
      const settings = {
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      };

      await storageModule.init(settings);

      expect(storageModule.collectionNames.flows).toBe('nodered-flows');
      expect(storageModule.collectionNames.credentials).toBe('nodered-credentials');
      expect(storageModule.collectionNames.settings).toBe('nodered-settings');
      expect(storageModule.collectionNames.sessions).toBe('nodered-sessions');
    });

    it('should override collection names with custom settings', async () => {
      const settings = {
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb',
          collectionNames: {
            flows: 'custom-flows',
            sessions: 'custom-sessions'
          }
        }
      };

      await storageModule.init(settings);

      expect(storageModule.collectionNames.flows).toBe('custom-flows');
      expect(storageModule.collectionNames.sessions).toBe('custom-sessions');
      // Non-overridden should use defaults
      expect(storageModule.collectionNames.credentials).toBe('nodered-credentials');
      expect(storageModule.collectionNames.settings).toBe('nodered-settings');
    });
  });

  describe('getFlows', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call findAll with flows collection', async () => {
      const mockFlows = [{ id: 'flow1' }, { id: 'flow2' }];
      mockMongoHandler.findAll.mockResolvedValue(mockFlows);

      const result = await storageModule.getFlows();

      expect(mockMongoHandler.findAll).toHaveBeenCalledWith('nodered-flows');
      expect(result).toEqual(mockFlows);
    });
  });

  describe('saveFlows', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call saveAll with flows collection and data', async () => {
      const flows = [{ id: 'flow1' }, { id: 'flow2' }];

      await storageModule.saveFlows(flows);

      expect(mockMongoHandler.saveAll).toHaveBeenCalledWith('nodered-flows', flows);
    });
  });

  describe('getCredentials', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call findAll with credentials collection', async () => {
      const mockCreds = [{ node: 'node1', creds: {} }];
      mockMongoHandler.findAll.mockResolvedValue(mockCreds);

      const result = await storageModule.getCredentials();

      expect(mockMongoHandler.findAll).toHaveBeenCalledWith('nodered-credentials');
      expect(result).toEqual(mockCreds);
    });
  });

  describe('saveCredentials', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call saveAll with credentials collection and data', async () => {
      const credentials = [{ node: 'node1', creds: {} }];

      await storageModule.saveCredentials(credentials);

      expect(mockMongoHandler.saveAll).toHaveBeenCalledWith('nodered-credentials', credentials);
    });
  });

  describe('getSettings', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call findAll with settings collection', async () => {
      const mockSettings = [{ key: 'value' }];
      mockMongoHandler.findAll.mockResolvedValue(mockSettings);

      const result = await storageModule.getSettings();

      expect(mockMongoHandler.findAll).toHaveBeenCalledWith('nodered-settings');
      expect(result).toEqual(mockSettings);
    });
  });

  describe('saveSettings', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call saveAll with settings collection and data', async () => {
      const settings = [{ key: 'value' }];

      await storageModule.saveSettings(settings);

      expect(mockMongoHandler.saveAll).toHaveBeenCalledWith('nodered-settings', settings);
    });
  });

  describe('getSessions', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call findAll with sessions collection', async () => {
      const mockSessions = [{ session: 'data' }];
      mockMongoHandler.findAll.mockResolvedValue(mockSessions);

      const result = await storageModule.getSessions();

      expect(mockMongoHandler.findAll).toHaveBeenCalledWith('nodered-sessions');
      expect(result).toEqual(mockSessions);
    });
  });

  describe('saveSessions', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call saveAll with sessions collection and data', async () => {
      const sessions = [{ session: 'data' }];

      await storageModule.saveSessions(sessions);

      expect(mockMongoHandler.saveAll).toHaveBeenCalledWith('nodered-sessions', sessions);
    });
  });

  describe('getLibraryEntry', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call findOneByPath with type and path', async () => {
      const mockEntry = { content: 'data' };
      mockMongoHandler.findOneByPath.mockResolvedValue(mockEntry);

      const result = await storageModule.getLibraryEntry('functions', '/my/function');

      expect(mockMongoHandler.findOneByPath).toHaveBeenCalledWith('functions', '/my/function');
      expect(result).toEqual(mockEntry);
    });
  });

  describe('saveLibraryEntry', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          mongoUrl: 'mongodb://localhost:27017',
          database: 'testdb'
        }
      });
    });

    it('should call saveOrUpdateByPath with type, path, meta and body', async () => {
      const meta = { type: 'function' };
      const body = 'function code here';

      await storageModule.saveLibraryEntry('functions', '/my/function', meta, body);

      expect(mockMongoHandler.saveOrUpdateByPath).toHaveBeenCalledWith(
        'functions',
        '/my/function',
        meta,
        body
      );
    });
  });
});

describe('Constants', () => {
  it('should have correct default collection names', () => {
    expect(constants.DefaultCollectionNames).toEqual({
      flows: 'nodered-flows',
      credentials: 'nodered-credentials',
      settings: 'nodered-settings',
      sessions: 'nodered-sessions'
    });
  });
});
