const storageModule = require('./index');
const constants = require('./constants');

// Mock the adapters module
jest.mock('./adapters', () => {
  const mockAdapter = {
    connect: jest.fn().mockResolvedValue(),
    close: jest.fn().mockResolvedValue(),
    findAll: jest.fn().mockResolvedValue([]),
    saveAll: jest.fn().mockResolvedValue(),
    findOneByPath: jest.fn().mockResolvedValue({}),
    saveOrUpdateByPath: jest.fn().mockResolvedValue()
  };

  return {
    AdapterFactory: {
      create: jest.fn(() => mockAdapter)
    },
    _mockAdapter: mockAdapter
  };
});

const { AdapterFactory, _mockAdapter } = require('./adapters');

describe('Storage Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    _mockAdapter.connect.mockResolvedValue();
    _mockAdapter.findAll.mockResolvedValue([]);
    _mockAdapter.saveAll.mockResolvedValue();
    _mockAdapter.findOneByPath.mockResolvedValue({});
    _mockAdapter.saveOrUpdateByPath.mockResolvedValue();
  });

  describe('init', () => {
    describe('new configuration format', () => {
      it('should initialize with explicit type and url', async () => {
        const settings = {
          storageModuleOptions: {
            type: 'postgres',
            url: 'postgresql://localhost:5432/testdb',
            database: 'testdb'
          }
        };

        await storageModule.init(settings);

        expect(AdapterFactory.create).toHaveBeenCalledWith('postgres', {
          url: 'postgresql://localhost:5432/testdb',
          database: 'testdb'
        });
        expect(_mockAdapter.connect).toHaveBeenCalled();
      });

      it('should initialize with postgres type', async () => {
        const settings = {
          storageModuleOptions: {
            type: 'postgres',
            url: 'postgresql://localhost:5432/testdb',
            database: 'testdb'
          }
        };

        await storageModule.init(settings);

        expect(AdapterFactory.create).toHaveBeenCalledWith('postgres', {
          url: 'postgresql://localhost:5432/testdb',
          database: 'testdb'
        });
      });
    });

    describe('legacy configuration format', () => {
      it('should initialize with postgresUrl', async () => {
        const settings = {
          storageModuleOptions: {
            postgresUrl: 'postgresql://localhost:5432/testdb',
            database: 'testdb'
          }
        };

        await storageModule.init(settings);

        expect(AdapterFactory.create).toHaveBeenCalledWith('postgres', {
          url: 'postgresql://localhost:5432/testdb',
          database: 'testdb'
        });
      });
    });

    describe('validation', () => {
      it('should throw error when storageModuleOptions is null', () => {
        const settings = { storageModuleOptions: null };

        expect(() => storageModule.init(settings)).toThrow('storageModuleOptions is required');
      });

      it('should throw error when no database name is provided', () => {
        const settings = {
          storageModuleOptions: {
            type: 'postgres',
            url: 'postgresql://localhost:5432/'
          }
        };

        expect(() => storageModule.init(settings)).toThrow('Database name is required');
      });
    });

    describe('collection names', () => {
      it('should use default collection names', async () => {
        const settings = {
          storageModuleOptions: {
            type: 'postgres',
            url: 'postgresql://localhost:5432/testdb',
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
            type: 'postgres',
            url: 'postgresql://localhost:5432/testdb',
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
        expect(storageModule.collectionNames.credentials).toBe('nodered-credentials');
      });
    });
  });

  describe('storage operations', () => {
    beforeEach(async () => {
      await storageModule.init({
        storageModuleOptions: {
          type: 'postgres',
          url: 'postgresql://localhost:5432/testdb',
          database: 'testdb'
        }
      });
    });

    describe('getFlows', () => {
      it('should call findAll with flows collection', async () => {
        _mockAdapter.findAll.mockResolvedValue([{ id: '1', type: 'tab' }]);

        const result = await storageModule.getFlows();

        expect(_mockAdapter.findAll).toHaveBeenCalledWith('nodered-flows');
        expect(result).toEqual([{ id: '1', type: 'tab' }]);
      });
    });

    describe('saveFlows', () => {
      it('should call saveAll with flows collection and data', async () => {
        const flows = [{ id: '1', type: 'tab' }];

        await storageModule.saveFlows(flows);

        expect(_mockAdapter.saveAll).toHaveBeenCalledWith('nodered-flows', flows);
      });
    });

    describe('getCredentials', () => {
      it('should call findAll with credentials collection and return object', async () => {
        _mockAdapter.findAll.mockResolvedValue([{ user1: 'pass1' }]);

        const result = await storageModule.getCredentials();

        expect(_mockAdapter.findAll).toHaveBeenCalledWith('nodered-credentials');
        expect(result).toEqual({ user1: 'pass1' });
      });

      it('should return empty object when no credentials exist', async () => {
        _mockAdapter.findAll.mockResolvedValue([]);

        const result = await storageModule.getCredentials();

        expect(_mockAdapter.findAll).toHaveBeenCalledWith('nodered-credentials');
        expect(result).toEqual({});
      });
    });

    describe('saveCredentials', () => {
      it('should call saveAll with credentials collection and array data', async () => {
        const credentials = { user1: 'pass1' };

        await storageModule.saveCredentials(credentials);

        expect(_mockAdapter.saveAll).toHaveBeenCalledWith('nodered-credentials', [credentials]);
      });

      it('should pass empty array when credentials are empty', async () => {
        await storageModule.saveCredentials({});

        expect(_mockAdapter.saveAll).toHaveBeenCalledWith('nodered-credentials', []);
      });
    });

    describe('getSettings', () => {
      it('should call findAll with settings collection and return object', async () => {
        _mockAdapter.findAll.mockResolvedValue([{ theme: 'dark' }]);

        const result = await storageModule.getSettings();

        expect(_mockAdapter.findAll).toHaveBeenCalledWith('nodered-settings');
        expect(result).toEqual({ theme: 'dark' });
      });

      it('should return empty object when no settings exist', async () => {
        _mockAdapter.findAll.mockResolvedValue([]);

        const result = await storageModule.getSettings();

        expect(_mockAdapter.findAll).toHaveBeenCalledWith('nodered-settings');
        expect(result).toEqual({});
      });
    });

    describe('saveSettings', () => {
      it('should call saveAll with settings collection and array data', async () => {
        const settings = { theme: 'dark' };

        await storageModule.saveSettings(settings);

        expect(_mockAdapter.saveAll).toHaveBeenCalledWith('nodered-settings', [settings]);
      });

      it('should pass empty array when settings are empty', async () => {
        await storageModule.saveSettings({});

        expect(_mockAdapter.saveAll).toHaveBeenCalledWith('nodered-settings', []);
      });
    });

    describe('getSessions', () => {
      it('should call findAll with sessions collection and return object', async () => {
        _mockAdapter.findAll.mockResolvedValue([{ session1: 'data1' }]);

        const result = await storageModule.getSessions();

        expect(_mockAdapter.findAll).toHaveBeenCalledWith('nodered-sessions');
        expect(result).toEqual({ session1: 'data1' });
      });

      it('should return empty object when no sessions exist', async () => {
        _mockAdapter.findAll.mockResolvedValue([]);

        const result = await storageModule.getSessions();

        expect(_mockAdapter.findAll).toHaveBeenCalledWith('nodered-sessions');
        expect(result).toEqual({});
      });
    });

    describe('saveSessions', () => {
      it('should call saveAll with sessions collection and array data', async () => {
        const sessions = { session1: 'data1' };

        await storageModule.saveSessions(sessions);

        expect(_mockAdapter.saveAll).toHaveBeenCalledWith('nodered-sessions', [sessions]);
      });

      it('should pass empty array when sessions are empty', async () => {
        await storageModule.saveSessions({});

        expect(_mockAdapter.saveAll).toHaveBeenCalledWith('nodered-sessions', []);
      });
    });

    describe('getLibraryEntry', () => {
      it('should call findOneByPath with type and path', async () => {
        _mockAdapter.findOneByPath.mockResolvedValue({ body: 'test' });

        const result = await storageModule.getLibraryEntry('functions', '/my/function');

        expect(_mockAdapter.findOneByPath).toHaveBeenCalledWith('functions', '/my/function');
        expect(result).toEqual({ body: 'test' });
      });
    });

    describe('saveLibraryEntry', () => {
      it('should call saveOrUpdateByPath with type, path, meta and body', async () => {
        const meta = { x: 1 };
        const body = 'function code';

        await storageModule.saveLibraryEntry('functions', '/my/function', meta, body);

        expect(_mockAdapter.saveOrUpdateByPath).toHaveBeenCalledWith(
          'functions',
          '/my/function',
          meta,
          body
        );
      });
    });

    describe('close', () => {
      it('should call adapter close', async () => {
        await storageModule.close();

        expect(_mockAdapter.close).toHaveBeenCalled();
      });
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