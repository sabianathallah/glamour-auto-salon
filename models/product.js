'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
  
    static associate(models) {
      Product.hasMany(models.OrderDetail);
      Product.belongsTo(models.Category, { foreignKey: 'CategoryId' });
    }
  }
  Product.init({
    productName: DataTypes.STRING,
    description: DataTypes.STRING,
    price: DataTypes.INTEGER,
    stock: DataTypes.INTEGER,
    CategoryId: DataTypes.INTEGER,
    imageUrl: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Product',
  });


//========
// models/product.js (tambahkan di bawah definisi model Product)
const { Op } = require('sequelize');

Product.filter = async function (sort, search, category, opts = {}) {
  const isPg = this.sequelize?.getDialect?.() === 'postgres';
  const where = {};

  // search by name/deskripsi
  if (search && search.trim()) {
    const like = isPg ? Op.iLike : Op.like;
    where[Op.or] = [
      { productName: { [like]: `%${search.trim()}%` } },
      { description: { [like]: `%${search.trim()}%` } }
    ];
  }

  // filter kategori (nama atau id)
  if (category && String(category).trim()) {
    if (/^\d+$/.test(String(category))) {
      where.CategoryId = Number(category);
    } else {
      // join category by name (case-insensitive)
      const like = isPg ? Op.iLike : Op.like;
      opts.include = [{
        association: this.associations?.Category, // pastikan Product.belongsTo(Category) sudah ada
        where: { name: { [like]: `%${String(category).trim()}%` } },
        required: true
      }];
    }
  }

  // sorting
  const sortMap = {
    newest: [['id', 'DESC']],
    price_asc: [['price', 'ASC']],
    price_desc: [['price', 'DESC']],
    name_asc: [['productName', 'ASC']],
    name_desc: [['productName', 'DESC']]
  };
  const order = sortMap[sort] || sortMap.newest;

  // pagination
  const limit = Math.max(parseInt(opts.limit, 10) || 12, 1);
  const offset = Math.max(parseInt(opts.offset, 10) || 0, 0);

  return this.findAndCountAll({ where, order, limit, offset, ...(opts.include ? { include: opts.include } : {}) });
};

  
  return Product;
};