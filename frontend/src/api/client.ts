import axios from 'axios';

export const spring = axios.create({
  baseURL: import.meta.env.VITE_SERVER_BASE_URL,
  // headers: {
  //   Authorization: `Bearer ${jwt: string}`,
  // },
  timeout: 10000,
});
