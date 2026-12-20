// Fotos do Unsplash. Para trocar, é só mudar o endereço (ou colocar uma imagem
// em frontend/public/img/ e usar foto: '/img/nome.jpg').
const parametros = '?auto=format&fit=crop&w=600&q=70';
const unsplash = (id) => `https://images.unsplash.com/${id}${parametros}`;
export const pratos = [
  { nome: 'Pizza Margherita', preco: 42, foto: unsplash('photo-1565299624946-b28f40a0ae38') },
  { nome: 'Hambúrguer da Casa', preco: 34, foto: unsplash('photo-1568901346375-23c9450c58cd') },
  { nome: 'Espaguete à Bolonhesa', preco: 38, foto: ('https://guiadacozinha.com.br/wp-content/uploads/2018/06/espagueteabolonhesa.webp') },
  { nome: 'Salada Caprese', preco: 26, foto: unsplash('photo-1512621776951-a57141f2eefd') },
  { nome: 'Feijoada Completa', preco: 45, foto: 'https://newr7-r7-prod.web.arc-cdn.net/resizer/v2/MVNXHFN6HNLZXHVV46LYTRX4LY.jpg?auth=c95d76d5d5b9ee73ca9e9c6b88b5014b81c8ddb852982ebe012290e327d1b7b7&width=1600&height=1044' },
  { nome: 'Pudim de Leite', preco: 14, foto: unsplash('photo-1702728109878-c61a98d80491') },
];
