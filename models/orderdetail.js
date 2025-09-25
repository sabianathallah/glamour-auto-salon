'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class OrderDetail extends Model {

    static associate(models) {
      OrderDetail.belongsTo(models.Order, {foreignKey: 'OrderId'});
      OrderDetail.belongsTo(models.Product, {foreignKey: 'ProductId'});
    }
  }
  OrderDetail.init({
    OrderId: DataTypes.INTEGER,
    ProductId: DataTypes.INTEGER,
    quantity: DataTypes.INTEGER,
    subtotal: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'OrderDetail',
  });
  return OrderDetail;
};