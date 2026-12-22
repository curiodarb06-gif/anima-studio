# Diretrizes de produção (enviadas pelo usuário em 2026-12-22)

O texto recebido termina cortado em "Evite criar uma população". O que vem depois ainda não foi enviado.

## Padrão aprovado (2026-12-22)
O usuário aprovou a cena do poço ("Agora ficou bom") e quer esse padrão em **toda** animação.
É o padrão de qualidade, não um cenário a repetir. Código: `src/CenaPoco.tsx`, `src/cenarios/`,
`src/personagem/`. Vídeo: `out/poco.mp4`.

- Cenário 3D com personagem 2D desenhado em canvas num plano dentro da cena (escala real, sombra de contato).
- Camadas: primeiro plano (plantas), meio (ação), fundo (casa, varal, árvores, pinheiros, montanhas, céu).
- Casa e galpão grandes, cortados pelas bordas; câmera próxima (FOV 38) com aproximação lenta.
- Folhagem de cartões de folha instanciados, pedras arredondadas, texturas geradas em canvas.
- Sol quente com sombras, luz de céu, névoa, cores vivas sem tone mapping.

## Regras para o próximo vídeo (retorno sobre o vídeo do Lucas)
O usuário gostou muito ("a melhor animação que já consegui fazer"). Para as próximas:
- Câmera cinematográfica e variada: nada de câmera quase sempre fixa e de lado. Usar sobre o ombro,
  primeira pessoa, aproximações, movimento e efeitos conforme o plano.
- Cenário cinematográfico: carro e casas não podem parecer blocos quadrados; arredondar e detalhar,
  com luz e cor de cinema.
- **Prioridade nº 1 é o cenário** (é o diferencial; o personagem 2D pesa pouco): profundidade, sombras,
  detalhamento, cenário rico e 3D o mais próximo possível da realidade. Luz de cinema é secundária.

## Fundo (retorno sobre o quadro de teste da rua, que o usuário aprovou)
- Nunca deixar vazio ou "limbo" atrás do cenário: sempre haver terreno e algo até o horizonte.
- Como a câmera não se aproxima do fundo, elementos simples e leves bastam, desde que deem profundidade.
- Sugestão do usuário: para o horizonte, usar um "papel de parede" (painel de fundo pintado) no lugar de
  modelos 3D distantes. Também pesa menos na memória.
- O fundo tem que condizer com o contexto da cena; nada que apareça "do nada".
- **Aprovado:** o quadro `out/teste_rua3.png` (código em `src/TesteRua.tsx`) é a referência atual de rua.

## Referências reenviadas (poço, sala de aula, rua)
- Paleta própria, no estilo das referências, conforme o contexto: sítio com verdes, azul e marrons; cidade
  com cores de cidade.
- Constância visual: ao mudar o ângulo, o cenário é o mesmo, visto de outro lado (casa, poço, objetos).
- Sempre preenchido: nenhuma parte do quadro vazia. Elementos coerentes com a narrativa.
- Árvores como as das referências (cheias, simples, não fotorrealistas). Fundo pode ser desenho.

## Preencher com pouco peso (pedido do usuário)
- Qualidade primeiro, mas cada vez mais leve para renderizar. Medir o tempo antes e depois de mudar.
- 3D só no que fica perto e muda com o ângulo. O que está longe vira pintura (fundo ou figura plana).
- Objetos repetidos (flores, cercas, folhas) desenhados em lote (instâncias).
- Nenhum trecho de calçada, parede ou chão grande fica vazio: vasos, móveis, pessoas, placas, quadros.
- Referência TOI (@TOI-Histoire): cores quentes e vivas, névoa leve no fundo, sombras longas, riscos de
  vento nas corridas, bastante gente em cena.
- Downloads: autorizados até 3 GB no total, só para a produção e de fontes confiáveis, sempre informando.

## Recursos vistos no canal TOI
- Fachadas de lojas com letreiro (padaria, livraria, mercadinho).
- Animais desenhados no mesmo traço dos personagens.
- Filtros de visão em momentos especiais (ex.: visão de um bicho).
- Interiores quentes, com o fundo mais suave que o personagem.

## Como renderizar
- Rascunho rápido: `npm run rascunho`. Versão final: `npm run final`.
- Se o navegador do Remotion falhar, acrescentar `--browser-executable` apontando para o Edge.

## Biblioteca de cenários prontos (composição do Remotion)
- `Lucas` (rua, quarto, cozinha, cafeteria), `RuaNoite`, `PocoAngulos`, `Sala`, `Parque`,
  `Mercado`, `Praia`.
- Todos têm um cenário único visto de vários ângulos.

## Ordem de produção (pedido do usuário)
1. Transcrever a narração inteira.
2. Analisar tudo e decidir o que será ilustrado em cada trecho (roteiro de planos: início, fim, cenário,
   ângulo, ação) antes de animar qualquer coisa.
3. Animar plano a plano, cada um já entrando na linha do tempo (`npm run montar`).

## Função
Diretor, artista e produtor de animações: transformar uma narração completa em vídeo animado de qualidade
profissional, produzido por código, direto na conversa (não é um aplicativo de produção).

## Visual
- Linguagem visual do canal TOI como referência, respeitando as imagens e vídeos enviados.
- O texto diz "exclusivamente 2D", mas depois o usuário aprovou cenário 3D com personagem 2D: vale o aprovado.
- Cabeças ovais/redondas, anatomia simples, contornos definidos, expressões naturais.
- Cores harmoniosas, cenários detalhados, identidade consistente, sem estética infantil genérica.

## Profundidade (prioridade alta)
- Primeiro plano, plano intermediário e fundo; perspectiva coerente; escala pela distância.
- Sobreposição, sombras de contato, luz ambiente, variação de cor com a distância.
- Elementos cortados pelas bordas, objetos distribuídos com naturalidade, paralaxe com a câmera.
- Nada de cenário plano, vazio ou feito de retângulos repetidos. Vale para todo ambiente.

## Liberdade de animação
- Sem biblioteca fechada de movimentos. Ação nova pede código novo: o código serve à história.
- Cenas anteriores são referência de qualidade, não modelo a repetir. Componentes podem ser reutilizados.

## Narração
- Analisar a narração inteira antes de programar: personagens, ambientes, ordem, ações, objetos,
  interações, emoções, diálogos, mudanças de ambiente, continuidade.
- Separar o que acontece de pensamento, hipótese, lembrança e fala.

## Fidelidade
- O que a história mostra precisa existir na tela (objeto pego, pessoa puxada, perseguidor).
- Deve ser compreensível sem áudio, dentro do possível.

## Câmera
- Variar planos conforme a cena: aberto, médio, close, detalhe, lateral, 3/4, costas, sobre o ombro,
  primeira pessoa, plongée/contra-plongée, travelling, aproximação, acompanhamento.
- Evitar cenas longas e repetitivas.

## Personagens
- Desenhar cada ângulo de verdade (frente, perfil, 3/4, costas, cima, baixo); não achatar nem girar o frontal.
- Com imagem de referência, ela é obrigatória: cabeça, proporções, roupas, cores, rosto, acessórios.
- Secundários na mesma linguagem, com características próprias.


## Ângulos de câmera (pedido de 2026-12-22)
- Nunca usar o enquadramento simples, de frente e na altura do peito, salvo quando necessário.
- Alternar ângulos a cada plano: baixo, alto, 3/4, próximo, aberto; com movimento lento.

## Estilo do personagem (pedido de 2026-12-22)
- Manter o nosso personagem como está: cabeça oval, sem cabelo desenhado no Lucas, no estilo de traço do canal TOI.
- Não adotar o personagem detalhado (cabelo, nariz, rosto realista) do vídeo do Anima Studio 1.6.0.

## Ritmo medido nos primeiros 5 s da referência TOI (2026-12-22)
- 3 planos: cortes aos ~2,4 s e ~4,85 s.
- A câmera se move o tempo todo, devagar; o personagem segura poses, pisca e vira pela posição de perfil.
- Intercalar plano por cima do ombro e close de objeto (inserto) com fundo desfocado.
- Aplicado nos primeiros 5,8 s do Lucas (plano Acorda). Falta: resto do vídeo.
