const fs = require('fs/promises');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class JsonDB {
  constructor(collectionName) {
    this.filePath = path.join(__dirname, '../data', `${collectionName}.json`);
    this.collectionName = collectionName;
  }

  async read() {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.filePath);
      try {
        await fs.access(dir);
      } catch {
        await fs.mkdir(dir, { recursive: true });
      }

      const data = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      if (error.code === 'ENOENT') {
        await this.write([]);
        return [];
      }
      throw error;
    }
  }

  async write(data) {
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
  }

  async find(query = {}) {
    const data = await this.read();
    return data.filter(item => {
      for (let key in query) {
        if (typeof query[key] === 'object' && query[key] !== null) {
            const val = new Date(item[key]);
            if (query[key].$gt) {
                if (val <= new Date(query[key].$gt)) return false;
            }
            if (query[key].$lt) {
                if (val >= new Date(query[key].$lt)) return false;
            }
        } else if (item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query) {
    const data = await this.read();
    const index = data.findIndex(item => {
        for (let key in query) {
            if (item[key] !== query[key]) return false;
        }
        return true;
    });
    
    if (index === -1) return null;
    
    const item = data[index];
    // Add a save method to mimic Mongoose
    item.save = async () => {
        const currentData = await this.read();
        const currentIndex = currentData.findIndex(i => i._id === item._id);
        if (currentIndex !== -1) {
            currentData[currentIndex] = { ...item, updatedAt: new Date().toISOString() };
            delete currentData[currentIndex].save; // Don't save the function
            await this.write(currentData);
        }
        return item;
    };
    return item;
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(item) {
    const data = await this.read();
    const newItem = { 
        ...item, 
        _id: uuidv4(), 
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    data.push(newItem);
    await this.write(data);
    return newItem;
  }

  async findByIdAndUpdate(id, update) {
    const data = await this.read();
    const index = data.findIndex(item => item._id === id);
    if (index === -1) return null;
    
    data[index] = { 
        ...data[index], 
        ...update, 
        updatedAt: new Date().toISOString() 
    };
    await this.write(data);
    return data[index];
  }

  async findByIdAndDelete(id) {
    const data = await this.read();
    const index = data.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = data.splice(index, 1);
    await this.write(data);
    return deleted[0];
  }

  async deleteMany(query) {
    const data = await this.read();
    const itemsToDelete = await this.find(query);
    const idsToDelete = itemsToDelete.map(i => i._id);
    const keptData = data.filter(item => !idsToDelete.includes(item._id));
    await this.write(keptData);
    return { deletedCount: itemsToDelete.length };
  }

  async countDocuments(query = {}) {
    const results = await this.find(query);
    return results.length;
  }
}

module.exports = JsonDB;
