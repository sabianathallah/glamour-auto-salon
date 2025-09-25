'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
  
    static associate(models) {
      Payment.belongsTo(models.Order)
    }
  }
  Payment.init({
    OrderId: DataTypes.INTEGER,
    paymentDate: DataTypes.DATE,
    amount: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Payment',
  });
  return Payment;
};