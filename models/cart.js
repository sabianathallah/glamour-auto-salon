'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Cart extends Model {

    static associate(models) {
      Cart.belongsTo(models.Order),
      Cart.hasMany(models.CartItem)
    }
  }
  Cart.init({
    OrderId: DataTypes.INTEGER,
    cartCreateAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Cart',
  });
  return Cart;
};