// @vitest-environment jsdom
import React from 'react';
import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { App, Auth, Lesson, request } from '../src/App.jsx';
import { lessons } from '../src/content.js';
vi.mock('../src/audio.js',async importOriginal=>({...await importOriginal(),playNote:vi.fn(),playDrum:vi.fn(),sequence:vi.fn(),tone:vi.fn(),stopPlayback:vi.fn()}));
const user={name:'Ana',email:'ana@example.com',age:'adult',instrument:'piano'};
const reply=(data,ok=true)=>({ok,json:async()=>data});
const OFFLINE='Sem conexão com o servidor. Verifique sua internet e tente novamente.';
beforeEach(()=>{
 vi.clearAllMocks();localStorage.clear();document.documentElement.dataset.theme='light';
 vi.stubGlobal('matchMedia',vi.fn(()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()})));
 vi.stubGlobal('fetch',vi.fn(async()=>reply({user,progress:[]})));
 document.startViewTransition=undefined;
});
afterEach(()=>{cleanup();vi.unstubAllGlobals()});

test('DEF-02: falha de rede e resposta inválida viram mensagens em português',async()=>{
 fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
 await expect(request('me')).rejects.toThrow(OFFLINE);
 fetch.mockResolvedValueOnce({ok:false,json:async()=>{throw new SyntaxError('Unexpected token E')}});
 await expect(request('complete',{id:'notes'})).rejects.toThrow('Não foi possível concluir. Tente novamente.');
 fetch.mockResolvedValueOnce(reply({error:'Confira os campos do perfil.'},false));
 await expect(request('profile',{})).rejects.toThrow('Confira os campos do perfil.');
});

test('DEF-02: conclusão de aula sem rede mostra mensagem clara e permite revisar',async()=>{
 fetch.mockRejectedValue(new TypeError('Failed to fetch'));
 render(<Lesson lesson={lessons[0]} user={{...user,age:'child'}} onSuccess={vi.fn()} close={vi.fn()}/>);
 fireEvent.click(screen.getByRole('button',{name:'Praticar o que aprendi'}));
 for(const [i,q] of lessons[0].questions.slice(0,2).entries()){fireEvent.click(screen.getByText(q.options[q.answer],{exact:true}).closest('button'));fireEvent.click(screen.getByRole('button',{name:'Verificar resposta'}));fireEvent.click(screen.getByRole('button',{name:i?'Concluir aula':'Próxima pergunta'}))}
 expect(await screen.findByRole('alert')).toHaveTextContent(OFFLINE);
 expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();
 expect(screen.getByRole('button',{name:'Revisar e tentar novamente'})).toBeEnabled();
});

test('DEF-01: salvar o perfil confirma no formulário, sem aviso de erro nem mensagem presa em outras páginas',async()=>{
 render(<App/>);await screen.findByRole('heading',{name:'No seu ritmo, Ana.'});
 fireEvent.click(screen.getByRole('button',{name:'Abrir perfil'}));
 fetch.mockResolvedValueOnce(reply({user:{...user,name:'Bia'},progress:[]}));
 fireEvent.click(screen.getByRole('button',{name:'Salvar alterações'}));
 expect(await screen.findByText('Alterações salvas.')).toBeInTheDocument();
 expect(screen.queryByRole('alert')).not.toBeInTheDocument();
 expect(screen.queryByText('Perfil atualizado.')).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Minha trilha'}));
 expect(await screen.findByRole('heading',{name:'No seu ritmo, Bia.'})).toBeInTheDocument();
 expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('DEF-04: singular para uma aula, um dia e um acerto; plural nos demais',async()=>{
 fetch.mockResolvedValue(reply({user,progress:[{lesson_id:'notes',score:100,xp:50,completed_at:'2026-11-26T12:00:00Z'}]}));
 render(<App/>);await screen.findByRole('heading',{name:'No seu ritmo, Ana.'});
 expect(screen.getByText('dia de prática')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Conquistas'}));
 expect(screen.getByRole('heading',{name:'1 aula'})).toBeInTheDocument();
 expect(screen.getByRole('heading',{name:'1 dia'})).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Treino auditivo'}));
 expect(screen.getByText('0 acertos nesta sessão de treino livre')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Ouvir as notas'}));fireEvent.click(screen.getByRole('button',{name:'Subiu'}));
 expect(screen.getByText('1 acerto nesta sessão de treino livre')).toBeInTheDocument();
});

test('DEF-03: aula recebe o foco, prende Tab/Shift+Tab, fecha com Esc e devolve o foco',()=>{
 const opener=document.createElement('button');opener.textContent='Abrir';document.body.append(opener);opener.focus();
 const close=vi.fn();const view=render(<Lesson lesson={lessons[0]} user={user} onSuccess={vi.fn()} close={close}/>);
 const dialog=screen.getByRole('dialog');expect(dialog).toHaveFocus();
 const closeButton=screen.getByRole('button',{name:'Fechar aula'}),practice=screen.getByRole('button',{name:'Praticar o que aprendi'});
 practice.focus();fireEvent.keyDown(document,{key:'Tab'});expect(closeButton).toHaveFocus();
 fireEvent.keyDown(document,{key:'Tab',shiftKey:true});expect(practice).toHaveFocus();
 opener.focus();fireEvent.keyDown(document,{key:'Tab'});expect(closeButton).toHaveFocus();
 practice.focus();fireEvent.click(practice);expect(practice).not.toBeInTheDocument();expect(dialog).toHaveFocus();
 fireEvent.keyDown(document,{key:'Escape'});expect(close).toHaveBeenCalledOnce();
 view.unmount();expect(opener).toHaveFocus();opener.remove();
 fireEvent.keyDown(document,{key:'Escape'});expect(close).toHaveBeenCalledOnce();
});

test('DEF-03: cadastro mantém o foco no primeiro campo e fecha com Esc',()=>{
 const close=vi.fn();render(<Auth onSuccess={vi.fn()} close={close}/>);
 expect(screen.getByLabelText('Como podemos chamar você?')).toHaveFocus();
 fireEvent.keyDown(document,{key:'Escape'});expect(close).toHaveBeenCalledOnce();
});

test('DEF-03: Esc no app fecha o modal da aula',async()=>{
 render(<App/>);await screen.findByRole('heading',{name:'No seu ritmo, Ana.'});
 fireEvent.click(screen.getByRole('button',{name:'As sete notas musicais'}));expect(screen.getByRole('dialog')).toBeInTheDocument();
 fireEvent.keyDown(document,{key:'Escape'});await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
