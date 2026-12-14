// Tipos da API, tirados dos schemas Zod do back. Se o back mudar uma resposta,
// o typecheck do front quebra aqui (ou onde o tipo é usado).
import type { loginRespostaSchema, usuarioSchema } from '@back/modules/auth/schemas.js';
import type { erroSchema } from '@back/shared/errors/schemas.js';
import type { z } from 'zod';

export type { LoginBody } from '@back/modules/auth/schemas.js';

export type Usuario = z.infer<typeof usuarioSchema>;
export type Papel = Usuario['papel'];
export type LoginResposta = z.infer<typeof loginRespostaSchema>;
export type CorpoDeErro = z.infer<typeof erroSchema>;
export type DetalheDeErro = NonNullable<CorpoDeErro['erro']['detalhes']>[number];
