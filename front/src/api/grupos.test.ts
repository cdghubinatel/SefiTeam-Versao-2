import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { edicaoCom, fisica, grupo } from '../test/grupos.js';
import { chavesDeGrupos, gravarMeuGrupo } from './grupos.js';
import type { MinhasFisicas } from './tipos.js';

describe('gravarMeuGrupo', () => {
  it('põe o grupo só na Física dele, sem mexer nas outras', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(
      chavesDeGrupos.minhasFisicas,
      edicaoCom(fisica({ id: 1 }), fisica({ id: 2 })),
    );

    gravarMeuGrupo(queryClient, 2, grupo({ numero: 7 }));

    const dados = queryClient.getQueryData<MinhasFisicas>(chavesDeGrupos.minhasFisicas);
    expect(dados?.fisicas.map((f) => f.grupo?.numero ?? null)).toEqual([null, 7]);
  });

  it('sem nada no cache, não inventa dados', () => {
    const queryClient = new QueryClient();

    gravarMeuGrupo(queryClient, 1, grupo());

    expect(queryClient.getQueryData(chavesDeGrupos.minhasFisicas)).toBeUndefined();
  });
});
