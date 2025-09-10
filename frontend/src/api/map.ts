import axios from 'axios';

type ApiRes<T> = { success: boolean; message: string; data: T };
