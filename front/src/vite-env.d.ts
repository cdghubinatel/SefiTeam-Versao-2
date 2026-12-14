/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Endereço da API (ex.: http://127.0.0.1:3333). Obrigatório no build de produção. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
