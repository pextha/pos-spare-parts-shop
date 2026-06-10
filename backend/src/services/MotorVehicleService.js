const MotorVehicle = require('../models/MotorVehicle');

class MotorVehicleService {
  static async getAllMotorVehicles() {
    return MotorVehicle.findAll();
  }

  static async getMotorVehicleById(id) {
    const vehicle = await MotorVehicle.findById(id);
    if (!vehicle) {
      throw new Error('Motor vehicle not found');
    }
    return vehicle;
  }

  static async createMotorVehicle(data) {
    try {
      const id = await MotorVehicle.create(data);
      const newVehicle = await MotorVehicle.findById(id);
      return newVehicle;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw new Error('Motor vehicle already exists');
      }
      throw err;
    }
  }

  static async updateMotorVehicle(id, data) {
    const vehicle = await MotorVehicle.findById(id);
    if (!vehicle) {
      throw new Error('Motor vehicle not found');
    }

    try {
      await MotorVehicle.update(id, data);
      const updatedVehicle = await MotorVehicle.findById(id);
      return updatedVehicle;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw new Error('Motor vehicle already exists');
      }
      throw err;
    }
  }

  static async deleteMotorVehicle(id) {
    const vehicle = await MotorVehicle.findById(id);
    if (!vehicle) {
      throw new Error('Motor vehicle not found');
    }

    const success = await MotorVehicle.deactivate(id);
    return success;
  }
}

module.exports = MotorVehicleService;
