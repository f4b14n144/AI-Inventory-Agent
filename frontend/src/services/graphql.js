import { GraphQLClient, gql } from 'graphql-request';

// Apuntamos al backend - usa la misma IP que el navegador
const BACKEND_HOST = window.location.hostname;
const BACKEND_PORT = 9000;
const GRAPHQL_ENDPOINT = `http://${BACKEND_HOST}:${BACKEND_PORT}/graphql`;

const client = new GraphQLClient(GRAPHQL_ENDPOINT);

// La "mutación" es la orden de escritura
const CREATE_PRODUCT_MUTATION = gql`
  mutation CreateProduct($input: ProductInput!) {
    createProduct(input: $input) {
      id
      name
      status
      createdAt
    }
  }
`;

export const saveProductToDB = async (productData) => {
  // Preparamos los datos usando las rutas de archivos devueltas por el servidor
  const input = {
    name: productData.name || "Producto Desconocido",
    brand: productData.brand,
    content: productData.content,
    quantity: productData.quantity,
    description: productData.description,
    nutritionData: productData.nutrition_data,
    imageFrontPath: productData.image_front_path || "", 
    imageBackPath: productData.image_back_path || "",
    status: "VERIFIED"
  };

  try {
    const data = await client.request(CREATE_PRODUCT_MUTATION, { input });
    return data.createProduct;
  } catch (error) {
    console.error("Error guardando en GraphQL:", error);
    throw error;
  }
};