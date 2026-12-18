# Órbita 3D

Explore o Sistema Solar em português direto no navegador. Gire os planetas, observe as luzes noturnas da Terra e pilote até a Lua. Para assistir à viagem sem pilotar, abra **Cinema**.

## Primeira viagem

1. Em **Explorar**, escolha um planeta e arraste para mudar o ângulo. Use **Foto 4K** para salvar um PNG de 3840 × 2160 sem a interface.
2. Abra **Cockpit**, selecione **Marte** e, após a chegada, clique em **Pousar**. Use **Órbita** para decolar.
3. Ative **Voo livre** e selecione **Andrômeda** para iniciar uma aproximação automática. Use **Voltar à órbita** para explorar o destino de perto.

O **Mapa orbital** permite escolher planetas em movimento. Em **Comparar**, consulte diâmetro, gravidade, rotação e densidade de dois planetas lado a lado.

## Controles

| Modo | Comando | Ação |
| --- | --- | --- |
| Explorar | Arrastar | Girar e inclinar o planeta |
| Explorar | Roda do mouse, pinça ou botões + e − | Ajustar o zoom |
| Explorar | Setas esquerda e direita | Trocar de planeta |
| Viagem entre planetas | Esc ou Pular viagem | Ir direto ao destino |
| Cockpit | Arrastar | Olhar ao redor |
| Cockpit | W e S | Avançar e recuar |
| Cockpit | A e D | Deslocar para os lados |
| Voo livre | Shift esquerdo com as teclas de movimento | Acelerar |
| Cockpit | Scanner | Identificar o alvo |
| Cinema | Espaço | Pausar ou continuar |
| Cinema e Cockpit | Esc | Sair e voltar ao explorador |

No celular, arraste para olhar e segure os botões de movimento. No Cinema, toque na tela para exibir os controles.

## Publicar no GitHub Pages

O projeto é estático. Ele dispensa instalação de pacotes, chaves de API e compilação.

1. Crie um repositório no GitHub. Para publicar com uma conta gratuita, escolha um repositório público.
2. Coloque `index.html` e `README.md` na raiz da branch `main`. Na versão modular, envie também todas as pastas e arquivos extraídos do ZIP, mantendo a estrutura original. Na versão com tudo incorporado no HTML, os dois arquivos bastam.
3. Abra **Settings → Pages**. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha **main** e **/ (root)**. Clique em **Save**.
5. Quando a publicação terminar, use **Visit site** na página de configurações do Pages.

Consulte o [guia oficial do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Executar localmente

A versão independente pode ser aberta diretamente no navegador. Para testar a versão modular, abra um terminal na pasta que contém `index.html` e inicie um servidor local com Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

No Windows, também é possível usar `py -m http.server 8000 --bind 127.0.0.1`. Abra [localhost:8000](http://localhost:8000) e use Ctrl+C no terminal para encerrar.

## Tecnologia e limites

O site usa HTML, CSS, JavaScript, Canvas 2D, WebGL 2 e Web Audio. A voz de bordo depende das vozes disponíveis no navegador e no sistema operacional. A resolução durante o voo se adapta ao desempenho do dispositivo.

As distâncias, trajetórias, superfícies e efeitos são representações artísticas. Os mapas de Urano e Netuno têm 2048 × 1024 pixels. Os demais planetas usam mapas de 4096 × 2048 pixels.

## Créditos

Os mapas de planetas, Lua, Sol, nuvens e luzes noturnas foram adaptados de [Solar System Scope](https://www.solarsystemscope.com/textures/) sob a licença [Creative Commons Atribuição 4.0 Internacional](https://creativecommons.org/licenses/by/4.0/deed.pt). As adaptações incluem redimensionamento, conversão para WebP e ajustes de nitidez e iluminação. Mantenha os créditos ao redistribuir esses mapas.

As ilustrações do cockpit, do fundo espacial e das miniaturas foram geradas com IA. A trilha e os sons da nave são sintetizados no navegador.
