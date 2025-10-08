//Listar productos con más de 3 comentarios y cuyo precio supere $100
db.productos.aggregate([
  { $match: {
     "comentarios.2": { $exists: true },"precio": { $gt: 100 } 
} },

  {
    $project: {
    nombre: 1,
    precio: 1,
    categoria: 1,
    stock: 1,
    descripcion: 1,
    cantidad_comentarios: { $size: "$comentarios" }}
  }
]);
//Buscar productos con nombre que comience con letra "A" o "P" usando REGEX
db.productos.aggregate([
  { $match: { nombre: { $regex: "^(A|P)", $options: "i" } } },
  { $project: { nombre: 1, precio: 1, categoria: 1, _id: 0 } }
]);

//Agrupar por categoría y obtener: cantidad, promedio de precio, y stock máximo
db.productos.aggregate([
  {
    $group: {
      _id: "$categoria",
      cantidad: { $sum: 1 },
      promedio_precio: { $avg: "$precio" },
      stock_maximo: { $max: "$stock" }
    }
  },
  { $sort: { cantidad: -1 } }
]);
//Filtrar productos que tengan al menos un comentario con la palabra “recomendado” o “perfecto”
db.productos.aggregate([
  {
    $project: {
      nombre: 1,
      comentarios: {
        $filter: {
          input: "$comentarios",
          as: "coment",
          cond: {
            $regexMatch: {
              input: "$$coment.comentario",
              regex: "(recomendado|perfecto)",
              options: "i"
            }
          }
        }
      }
    }
  },
  { $match: { "comentarios.0": { $exists: true } } }
]);

//Mostrar los 5 usuarios con más comentarios hechos
db.productos.aggregate([
  { $unwind: "$comentarios" },
  {
    $group: {
      _id: "$comentarios.usuario",
      total_comentarios: { $sum: 1 }
    }
  },
  { $sort: { total_comentarios: -1 } },
  { $limit: 5 }
]);