'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class CartItem extends Model {

    static associate(models) {
      CartItem.belongsTo(models.Cart, {foreignKey: 'CartId'})
      CartItem.belongsTo(models.Product, {foreignKey: 'ProductId'})
    }
  }
  CartItem.init({
    CartId: DataTypes.INTEGER,
    ProductId: DataTypes.INTEGER,
    quantity: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'CartItem',
  });
  return CartItem;
};