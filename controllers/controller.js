const {User, Product, Category , Order, OrderDetail, Payment, sequelize } = require ('../models')
const {getError,
  formatPrice
} = require ('../helpers/helper')
const { fn, col, literal } = require('sequelize');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize')

const STATUS = { pending: 'pending', paid: 'paid', cancelled: 'cancelled' }; 

async function ensurePendingOrder(userId) {
  let order = await Order.findOne({ where: { UserId: userId, status: STATUS.pending } });
  if (!order) order = await Order.create({ UserId: userId, orderDate: new Date(), status: STATUS.pending, totalAmount: 0 });
  return order;
}

async function recomputeTotal(orderId) {
  const details = await OrderDetail.findAll({ where: { OrderId: orderId } });
  const total = details.reduce((s, d) => s + Number(d.subtotal || 0), 0);
  await Order.update({ totalAmount: total }, { where: { id: orderId } });
  return total;
}

function rupiah(n){ return new Intl.NumberFormat('id-ID').format(n || 0); }

async function ensurePendingOrder(userId) {
  let order = await Order.findOne({
    where: { UserId: userId, status: false } 
  });

  if (!order) {
    order = await Order.create({
      UserId: userId,
      orderDate: new Date(),
      status: false,   
      totalAmount: 0
    });
  }

  return order;
}

class Controller{
    static async landingPage(req,res){
        try {
            res.render('landingPage')
        } catch (error) {
            res.send(error)
        }
    }


    static async getLogin(req,res){
        try {
    let { errors, msg } = req.query;
    // getError Helper
    res.render('login', { errors, getError, msg });
  } catch (error) {
    res.send(error);
  }
}


static async postLogin(req, res) {
  try {
    const { email, password } = req.body;

    let user = await User.findOne({ where: { email } });

    if (!user) {
      throw {
        name: 'SequelizeValidationError',
        errors: [{ message: 'msg:email atau password salah' }],
      };
    }

    // cek password
    const isValidPassword = bcrypt.compareSync(password, user.password);
    if (!isValidPassword) {
      throw {
        name: 'SequelizeValidationError',
        errors: [{ message: 'msg:email atau password salah' }],
      };
    }

    // set session 
    req.session.user = {
      id: user.id,
      role: user.role,
      fullName: user.fullName,
      userName: user.userName,
      email: user.email
    };
    if (user.role === 'admin') return res.redirect('/admin');
    return req.session.save(() => res.redirect('/productList'));

  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      const errs = error.errors.map(el => el.message).join(',');
      return res.redirect(`/login/?errors=${encodeURIComponent(errs)}`);
    }
    return res.send(error);
  }
}

    static async getRegister(req,res){
        try {
            let { errors } = req.query;
            res.render('register', {errors})
        } catch (error) {
            res.send(error);
        }
    }
    static async postRegister(req,res){
        try {
            let { fullName, userName, email, password } = req.body;

            await User.create({
            fullName,
            userName,  
            email,
            password
            });
            res.redirect('/login');
        } catch (error) {
            res.send(error);
        }

    }


    static async logout(req,res){
        try {
          const {search} = req.query
          let data = await Product.findAll()
        } catch (error) {
          
        }
    }


    static async productList(req, res) {
      try {
        let page = 'productList';

        // ambil query 
        let { sort, search, category, page: pageQuery, limit: limitQuery } = req.query;

        const limit = Math.max(parseInt(limitQuery, 10) || 12, 1);
        const currentPage = Math.max(parseInt(pageQuery, 10) || 1, 1);
        const offset = (currentPage - 1) * limit;

        const { rows: products, count } = await Product.filter(sort, search, category, { limit, offset });

        const pages = Math.max(Math.ceil(count / limit), 1);

        const user = res.locals.user; 

        return res.render('productList', {
        page, products, formatPrice, sort, search, category,
        pagination: { page: currentPage, pages },
        user, User
      });
      } catch (error) {
        console.error(error);
        res.send(error);
      }
    }


    static async postProduct(req,res){
        try {
            
        } catch (error) {
            res.send(error)
        }
    }
    static async categoryList(req,res){
       try {

          const categories = await Category.findAll({
            include: [{ model: Product, attributes: ['id','productName','imageUrl','CategoryId'] }],
            order: [['id','ASC']]
          });
          res.render('categoryList', { page: 'categoryList', categories });

        } catch (error) {
            res.send(error)
        }
    }


    static async addItem(req,res, next){
        try {
      const userId = req.session.user.id;
      const qty = Math.max(1, Number(req.body?.qty || 1));
      const product = await Product.findByPk(req.params.productId, { include: Category });
      if (!product) throw new Error('Product not found');

      const order = await ensurePendingOrder(userId);

      const [item, created] = await OrderDetail.findOrCreate({
        where: { OrderId: order.id, ProductId: product.id },
        defaults: { quantity: qty, unitPrice: product.price, subtotal: qty * product.price }
      });
      if (!created) {
        item.quantity += qty;
        item.unitPrice = product.price;                 
        item.subtotal  = item.quantity * item.unitPrice;
        await item.save();
      }

      await recomputeTotal(order.id);
      res.redirect(`/orders/${order.id}`);
    } catch (e) { next(e); }
  }


    static async redirectToCurrent(req,res, next){
        try{
      const order = await ensurePendingOrder(req.session.user.id);
      
      res.redirect(`/orders/${order.id}`);
    }catch(e){ next(e); }
  }


    static async orderShow(req, res, next) {
    try {
      const order = await Order.findByPk(req.params.orderId, {
        include: [
          { model: User, attributes: ['fullName','email'] },
          { model: OrderDetail, include: [{ model: Product, include: [Category] }] }
        ],
        order: [[OrderDetail, 'id', 'ASC']]
      });
      if (!order) throw new Error('Order not found');
      res.render('detail', { order, rupiah, page: 'Order Detail' });
    } catch (e) { next(e); }
  }


    static async updateQty(req, res, next) {
    try {
      const qty = Math.max(1, Number(req.body.quantity || 1));
      const item = await OrderDetail.findByPk(req.params.detailId, { include: Product });
      if (!item) throw new Error('Item not found');
      item.quantity = qty;
      item.subtotal = qty * (item.unitPrice ?? item.Product.price);
      await item.save();
      await recomputeTotal(req.params.orderId);

      res.redirect(`/orders/${req.params.orderId}`);
    } catch (e) { next(e); }
  }


    static async removeItem(req, res, next) {
    try {
      await OrderDetail.destroy({ where: { id: req.params.detailId, OrderId: req.params.orderId } });
      await recomputeTotal(req.params.orderId);

      res.redirect(`/orders/${req.params.orderId}`);
    } catch (e) { next(e); }
  }
    static async pay(req, res, next) {
    try {
    const order = await Order.findByPk(req.params.orderId);
    if (!order) return res.redirect('/productList?msg=order+not+found');

    if (!order.totalAmount || order.totalAmount <= 0) {
      return res.redirect(`/orders/${order.id}?msg=order+empty`);
    }

    await Payment.create({
      OrderId: order.id,
      amount: order.totalAmount,
      paymentDate: new Date()
    });

    order.status = true;  
    await order.save();

    res.redirect(`/orders/${order.id}?msg=payment+success`);
  } catch (err) { next(err); }
  }
  

  static async admin(req,res,next){
    try {
    // 1) daftar customer
    const customers = await User.findAll({
      where: { role: 'customer' },
      attributes: ['id', 'fullName', 'email', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });

    // 2) jumlah mobil per kategori (bar chart)
    const rows = await Category.findAll({
      attributes: [
        'name',
        [sequelize.fn('COUNT', sequelize.col('Products.id')), 'count']
      ],
      include: [{ model: Product, attributes: [] }],
      group: ['Category.id'],
      order: [[literal('count'), 'DESC']],
      raw: true
    });

    const labels = rows.map(r => r.name);
    const data = rows.map(r => Number(r.count));

    res.render('admin', {
      page: 'Admin Dashboard',
      customers,
      labels,
      data,
      msg: req.query.msg || ''
    });
  } catch (err) { next(err); }
  }

}

module.exports = Controller