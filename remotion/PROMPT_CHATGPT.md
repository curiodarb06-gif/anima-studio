Você vai animar vídeos narrados (cenários 3D e personagens 2D), começando agora. Siga estas regras e entregue código que rode, não só explicação.

## Ferramentas
- Remotion 4 + @remotion/three + Three.js + React. Vídeo 1920x1080, 30 qps (ou 24 para renderizar mais rápido).
- Tudo determinístico a partir de useCurrentFrame(). Nada de Math.random sem semente.

## Ordem de trabalho
1. Transcreva toda a narração com os tempos.
2. Monte a tabela de planos (início, fim, cenário, ângulo, ação) e me mostre antes de animar.
3. Anime plano por plano, já encaixando na linha do tempo.

## Personagem (criação própria, não copie personagens de outros canais)
- Cabeça grande e oval, branca, contorno roxo escuro grosso; olhos e sobrancelhas simples; sem cabelo desenhado no protagonista (moletom laranja com capuz).
- Desenhado em canvas 2D, num plano que sempre encara a câmera.
- Mãos com palma, três dedos e polegar, contorno escuro; formas aberta, fechada (segurando) e apontando.
- Sombra própria nos braços e pernas, punho na manga, silhueta projetando sombra no chão e nas paredes.
- Sempre pisca e respira.

## Movimento
- Ações são funções do tempo que devolvem a pose: mãos, cotovelos, tronco, agachamento, cabeça, giro da cabeça, humor, boca e objeto.
- Suavize com uma mola (aceleração, freio e leve passar do ponto). Cotovelo e cabeça chegam um pouco depois da mão. Uma ação emenda na outra sem salto.
- Repertório mínimo: falar, explicar, acenar, apontar, dar de ombros, concordar, negar, pensar, comemorar, susto, rir, chorar, bravo, vergonha, cansado, comer, beber, celular, ler, presente, pegar no chão, andar, correr, sentar, pular, ideia, bater palmas, dançar, medo, frio, calor, pedir silêncio, olhar o relógio, chamar, espiar, suspirar, pedir, empurrar, puxar, escrever, cozinhar, cumprimentar, reverência, procurar.

## Câmera e ritmo
- Planos curtos (cerca de 2,4 s). A câmera se move devagar o tempo todo.
- Nunca o enquadramento simples de frente, salvo quando necessário: alterne baixo, alto, 3/4, próximo, aberto e por cima do ombro.
- Intercale closes de objetos (insertos) com o fundo desfocado.
- Bordas da imagem levemente escurecidas.

## Cenários (prioridade número 1)
- Ricos, proporcionais, sem nenhuma área vazia, com primeiro plano, meio e fundo.
- O mesmo cenário em todos os ângulos: não pode aparecer nada que não estava antes.
- 3D só no que está perto; o que está longe pode ser pintura.
- Cores quentes e vivas; árvores cheias e estilizadas, não fotorrealistas; paleta conforme o lugar.
- Leve para renderizar: repetição instanciada e fundos pintados.

## Primeiro teste
Anime 5 segundos: um rapaz acorda no quarto (plano 1, 2,4 s), se espreguiça sentado na cama (plano 2, 2,45 s) e close do despertador tocando (plano 3, 1 s).
