let DatabaseSync;
let sqlite3Native;

try {
  DatabaseSync = require('node:sqlite').DatabaseSync;
} catch (e) {
  try {
    sqlite3Native = require('sqlite3').verbose();
  } catch (err) {
    console.error('Nem node:sqlite nem o pacote sqlite3 puderam ser carregados:', err);
  }
}

class Database {
  constructor(filename, mode, callback) {
    if (typeof mode === 'function') {
      callback = mode;
      mode = null;
    }
    if (DatabaseSync) {
      try {
        // In node:sqlite, ":memory:" creates in-memory database
        this.db = new DatabaseSync(filename);
        if (callback) {
          // Run in next tick to match async behavior of sqlite3
          process.nextTick(() => callback(null));
        }
      } catch (err) {
        if (callback) {
          process.nextTick(() => callback(err));
        } else {
          throw err;
        }
      }
    } else if (sqlite3Native) {
      this.nativeDb = new sqlite3Native.Database(filename, mode, callback);
    }
  }

  all(sql, params, callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    if (this.nativeDb) {
      return this.nativeDb.all(sql, this._convertParams(params), callback);
    }
    try {
      const stmt = this.db.prepare(sql);
      const rows = stmt.all(this._convertParams(params));
      if (callback) {
        process.nextTick(() => callback(null, rows));
      }
    } catch (err) {
      if (callback) {
        process.nextTick(() => callback(err));
      }
    }
  }

  run(sql, params, callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    if (this.nativeDb) {
      return this.nativeDb.run(sql, this._convertParams(params), callback);
    }
    try {
      const stmt = this.db.prepare(sql);
      const result = stmt.run(this._convertParams(params));
      
      const context = {
        lastID: result.lastInsertRowid !== undefined ? Number(result.lastInsertRowid) : undefined,
        changes: result.changes
      };
      
      if (callback) {
        process.nextTick(() => callback.call(context, null));
      }
    } catch (err) {
      if (callback) {
        process.nextTick(() => callback(err));
      }
    }
  }

  get(sql, params, callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    if (this.nativeDb) {
      return this.nativeDb.get(sql, this._convertParams(params), callback);
    }
    try {
      const stmt = this.db.prepare(sql);
      const row = stmt.get(this._convertParams(params));
      if (callback) {
        process.nextTick(() => callback(null, row));
      }
    } catch (err) {
      if (callback) {
        process.nextTick(() => callback(err));
      }
    }
  }

  close(callback) {
    if (this.nativeDb) {
      return this.nativeDb.close(callback);
    }
    try {
      this.db.close();
      if (callback) {
        process.nextTick(() => callback(null));
      }
    } catch (err) {
      if (callback) {
        process.nextTick(() => callback(err));
      }
    }
  }

  serialize(callback) {
    if (this.nativeDb) {
      return this.nativeDb.serialize(callback);
    }
    if (callback) callback();
  }

  configure(option, value) {
    if (this.nativeDb) {
      return this.nativeDb.configure(option, value);
    }
    // No-op for compatibility
    return this;
  }

  _convertParams(params) {
    if (!params) return {};
    
    const convertValue = (val) => {
      if (typeof val === 'boolean') {
        return val ? 1 : 0;
      }
      return val;
    };

    if (Array.isArray(params)) {
      return params.map(convertValue);
    }
    if (typeof params === 'object') {
      const converted = {};
      for (const [key, val] of Object.entries(params)) {
        const cleanKey = key.replace(/^[\$:@]/, '');
        converted[cleanKey] = convertValue(val);
      }
      return converted;
    }
    return [convertValue(params)];
  }
}

module.exports = {
  Database,
  verbose: () => module.exports,
  OPEN_READONLY: 1,
  OPEN_READWRITE: 2,
  OPEN_CREATE: 4
};
