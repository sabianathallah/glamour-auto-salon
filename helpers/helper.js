const getError = (str) => {
  let data = str.split(',');
  let obj = {};
  data.forEach((el) => {
    let res = el.split(':');
    obj[res[0]] = res[1];
  });
  return obj;
};

const formatPrice = (n) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(n || 0));

module.exports= {getError, formatPrice}