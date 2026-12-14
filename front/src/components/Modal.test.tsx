import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Botao } from './Botao.js';
import { CampoDeTexto } from './CampoDeTexto.js';
import { Modal } from './Modal.js';

/** Uma tela que abre o modal, como as telas reais vão fazer. */
function TelaComModal({ comAcoes = true }: { comAcoes?: boolean }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Botao onClick={() => setAberto(true)}>Adicionar dúvida</Botao>
      <Modal
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        titulo="Adicionar dúvida"
        acoes={
          comAcoes && (
            <>
              <Botao variante="secundario" onClick={() => setAberto(false)}>
                Cancelar
              </Botao>
              <Botao>Salvar</Botao>
            </>
          )
        }
      >
        <CampoDeTexto rotulo="Pergunta" />
      </Modal>
    </>
  );
}

async function abrir() {
  const usuario = userEvent.setup();
  render(<TelaComModal />);
  await usuario.click(screen.getByRole('button', { name: 'Adicionar dúvida' }));
  return usuario;
}

describe('Modal', () => {
  it('fechado, não mostra nada', () => {
    render(<TelaComModal />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('aberto, é um diálogo com o título como nome, o conteúdo e as ações', async () => {
    await abrir();

    const modal = await screen.findByRole('dialog', { name: 'Adicionar dúvida' });
    expect(modal).toContainElement(screen.getByLabelText('Pergunta'));
    expect(modal).toContainElement(screen.getByRole('button', { name: 'Salvar' }));
  });

  it('o foco entra no modal e fica preso nele', async () => {
    const usuario = await abrir();
    const modal = await screen.findByRole('dialog');

    expect(modal).toContainElement(document.activeElement as HTMLElement);
    for (let i = 0; i < 5; i++) {
      await usuario.tab();
      expect(modal).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it('Esc fecha e devolve o foco a quem abriu', async () => {
    const usuario = await abrir();
    await screen.findByRole('dialog');

    await usuario.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Adicionar dúvida' })).toHaveFocus();
  });

  it('clicar fora fecha', async () => {
    const usuario = await abrir();
    await screen.findByRole('dialog');

    await usuario.click(document.body);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('clicar dentro não fecha', async () => {
    const usuario = await abrir();

    await usuario.click(await screen.findByLabelText('Pergunta'));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('a ação da tela fecha (ex.: Cancelar)', async () => {
    const usuario = await abrir();

    await usuario.click(await screen.findByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('sem ações, não mostra o rodapé', async () => {
    const usuario = userEvent.setup();
    render(<TelaComModal comAcoes={false} />);
    await usuario.click(screen.getByRole('button', { name: 'Adicionar dúvida' }));

    await screen.findByRole('dialog');
    expect(screen.queryByRole('button', { name: 'Salvar' })).not.toBeInTheDocument();
  });
});
