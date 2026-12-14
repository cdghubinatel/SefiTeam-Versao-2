import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Botao } from './Botao.js';
import { CampoDeSelecao } from './CampoDeSelecao.js';
import { CampoDeTexto } from './CampoDeTexto.js';
import { Faixa } from './Faixa.js';
import { Status } from './Status.js';

describe('Botao', () => {
  it('é type="button" por padrão (não envia formulário sem querer)', () => {
    render(<Botao>Cancelar</Botao>);

    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveAttribute('type', 'button');
  });

  it('carregando: desabilita e marca aria-busy', async () => {
    const aoClicar = vi.fn();
    render(
      <Botao carregando onClick={aoClicar}>
        Salvar
      </Botao>,
    );

    const botao = screen.getByRole('button', { name: 'Salvar' });
    await userEvent.click(botao);

    expect(botao).toBeDisabled();
    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(aoClicar).not.toHaveBeenCalled();
  });

  it('sem carregar, não marca aria-busy', () => {
    render(<Botao>Salvar</Botao>);

    expect(screen.getByRole('button', { name: 'Salvar' })).not.toHaveAttribute('aria-busy');
  });

  it('usa as cores da variante', () => {
    render(
      <>
        <Botao>Primário</Botao>
        <Botao variante="secundario">Secundário</Botao>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Primário' })).toHaveClass('bg-primary-500');
    expect(screen.getByRole('button', { name: 'Secundário' })).toHaveClass('bg-neutral-0');
  });
});

describe('CampoDeTexto', () => {
  it('liga o rótulo ao campo', async () => {
    render(<CampoDeTexto rotulo="Login" />);

    const campo = screen.getByLabelText('Login');
    await userEvent.type(campo, 'GES589');

    expect(campo).toHaveValue('GES589');
  });

  it('dois campos na mesma tela têm ids diferentes', () => {
    render(
      <>
        <CampoDeTexto rotulo="Login" />
        <CampoDeTexto rotulo="Senha" />
      </>,
    );

    expect(screen.getByLabelText('Login').id).not.toBe(screen.getByLabelText('Senha').id);
  });
});

describe('CampoDeSelecao', () => {
  it('liga o rótulo ao select e troca a opção', async () => {
    render(
      <CampoDeSelecao rotulo="Física" defaultValue="">
        <option value="">Todas</option>
        <option value="1">Fis1</option>
        <option value="2">Fis2</option>
      </CampoDeSelecao>,
    );

    const campo = screen.getByRole('combobox', { name: 'Física' });
    expect(campo).toHaveValue('');

    await userEvent.selectOptions(campo, 'Fis2');

    expect(campo).toHaveValue('2');
  });

  it('desabilitado (ex.: Física travada no "Editar aluno")', () => {
    render(
      <CampoDeSelecao rotulo="Física" disabled>
        <option>Fis1</option>
      </CampoDeSelecao>,
    );

    expect(screen.getByRole('combobox', { name: 'Física' })).toBeDisabled();
  });
});

describe('Status', () => {
  it.each([
    ['formado', 'bg-success-bg', 'text-success-text'],
    ['naoFormado', 'bg-warning-bg', 'text-warning-text'],
    ['semGrupo', 'bg-neutral-200', 'text-neutral-600'],
    ['ativa', 'bg-info-bg', 'text-info-text'],
    ['finalizada', 'bg-neutral-200', 'text-neutral-600'],
  ] as const)('%s usa as cores do Figma', (variante, fundo, texto) => {
    render(<Status variante={variante}>Texto da tela</Status>);

    expect(screen.getByText('Texto da tela')).toHaveClass(fundo, texto, 'rounded-full');
  });
});

describe('Faixa', () => {
  it('erro é anunciado na hora (role="alert")', () => {
    render(<Faixa variante="erro">Deu errado.</Faixa>);

    expect(screen.getByRole('alert')).toHaveTextContent('Deu errado.');
    expect(screen.getByRole('alert')).toHaveClass('bg-danger-bg', 'text-danger-text');
  });

  it.each([
    ['info', 'bg-info-bg'],
    ['aviso', 'bg-warning-bg'],
    ['sucesso', 'bg-success-bg'],
  ] as const)('%s é um aviso discreto (role="status")', (variante, fundo) => {
    render(<Faixa variante={variante}>Mensagem.</Faixa>);

    expect(screen.getByRole('status')).toHaveClass(fundo);
  });
});
