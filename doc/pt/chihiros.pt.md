[← Voltar à página principal](README.pt.md)

# Bombas doseadoras Chihiros

O cartão desenha as bombas doseadoras Chihiros (2 e 4 cabeças) como uma Reefdoser EVO: a bomba, um frasco por cabeça com o seu nível e os dias que dura, o círculo do dia (doseado hoje / dose diária) e a fila das doses que ainda faltam hoje.

<!-- capture: chihiros-doser4 -->
<img src="../img/chihiros/doser4.png" width="400"/>

## O que é preciso

| Integração                                                                                                                                         | Função                                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [chihiros](https://github.com/TheMicDiet/chihiros-led-control) (TheMicDiet) **or** [chihiros](https://github.com/SH1FT-W/chihiros) (SH1FT-W), HACS | Controla a bomba por Bluetooth: programas, doses manuais, contadores, recipientes, calibração                                                                      |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component)                                                                        | Distingue as cabeças para o cartão e acrescenta o que a bomba não tem: o suplemento de uma cabeça, a sua **dosagem assistida** e as suas **tarefas de manutenção** |

A integração chihiros é usada tal como está, nada lhe é pedido: a cabeça a que pertence uma entidade só está escrita no seu identificador único, que um cartão não consegue ler. O ReefTank publica o mapa das entidades da bomba, cabeça a cabeça (sensor `doser_heads`, no dispositivo da bomba). Sem o ReefTank, o cartão indica-o em vez de desenhar a bomba, com um botão para o instalar a partir do HACS e outro para adicionar a integração; se o ReefTank estiver carregado mas ainda não tiver mapeado a bomba (versão antiga, bomba encontrada antes de um recarregamento), um botão abre a integração.

Assim que controla uma bomba, o ReefTank descarrega os **testes de água**, os **parâmetros** e os **suplementos** do [catálogo ReefTech](https://github.com/Elwinmage/reeftech-catalog) e mantém-nos atualizados (um dispositivo _ReefTank dosing catalog_, com uma entidade de atualização por secção, um interruptor de atualização automática e um botão _Atualizar agora_): os testes propostos pela dosagem assistida, as suas tabelas de leitura, os alvos e tolerâncias dos parâmetros. Antes da primeira descarga, ou sem ligação, usa-se a cópia incluída no ReefTank.

Funcionam as duas integrações chihiros, a que estiver instalada: a de TheMicDiet (um serviço `set_dosing_schedule`; antes da 2.0.0, entidades do editor do programa) e a de SH1FT-W (um serviço `set_dosing_program`; só as antigas bombas de 4 canais `DYDOSE`). O ReefTank lê e escreve cada uma à sua maneira e dá ao cartão o mesmo mapa e o mesmo programa. A integração de SH1FT-W não tem programa de 24 horas, aceita um só período personalizado e calibra com a sua ação `chihiros.calibrate_pump`.

A bomba é reconhecida pelo fabricante e pelo modelo (`Chihiros` / `Dosing Pump`); as calhas, agitadores e aquecedores da mesma integração ficam de fora. A vista segue o número de cabeças definido na integração chihiros (Configurar): 2 ou 4 (8 é desenhado como 4 por agora).

## A vista

### 1. A bomba

- **⚙**: a calibração. _Calibrar bomba_ abre uma reparação do Home Assistant (sino, ou Definições > Sistema > Reparações) que segue o assistente da app do fabricante para uma cabeça. A tarefa de manutenção de calibração da cabeça fica depois feita sozinha.
- **🔧**: as tarefas de manutenção da bomba (laranja quando uma se aproxima, a piscar quando atrasada).

### 2. Uma cabeça

- **Círculo**: doseado hoje face à dose diária. Toque: configuração da cabeça; pressão longa: programa ligado/desligado.
- **Copo**: uma dose manual do volume definido no seu diálogo.
- **Frasco**: o suplemento da cabeça, o seu nível e os dias que dura. Toque: o suplemento, escolhido no catálogo de suplementos como numa ReefDose (imagem, marca, tamanhos); depois um botão por tamanho define o tamanho do recipiente da integração e marca o frasco cheio. A seguir, o toque abre o recipiente (tamanho, conteúdo, reabastecido, dias restantes, total doseado, última calibração).

### 3. Configuração da cabeça

- **Programa**: o editor da ReefDose — único, 24 horas, temporizador, personalizado, os dias — com os tipos e o número de doses ou períodos que a integração da cabeça aceita. _Guardar_ envia-o para a bomba através do ReefTank (`reeftank.doser_schedule`); antes nada lhe chega.
- **Programa definido na aplicação Chihiros**: a bomba não o consegue devolver, por isso o cartão não o conhece. Enquanto não tiver sido visto um dia inteiro, o círculo mostra o doseado sem objetivo; depois o ReefTank estima o programa a partir das doses que a bomba conta (volume, horas com cerca de 5 minutos de precisão, apenas os dias em que foi vista uma dose; uma dose manual da aplicação conta nela), para o círculo, a fila e o editor. _Guardar_ substitui o programa da aplicação: verifique primeiro os dias e os volumes e não o altere mais na aplicação.
- **Dosagem assistida**: como numa ReefDose (ver [dosagem assistida](reefdose.pt.md)): o ReefTank propõe uma dose diária a partir dos seus testes, registados no aquário onde a bomba está colocada (ou no único aquário), lidos com um teste do catálogo ou introduzidos. Aplicá-la escreve a dose diária (ou reescala as doses do temporizador) e guarda o programa. Os testes são os do aquário: basta corrigir ou apagar um lá.

  Do teste de água à bomba: o KH por titulação, o iodo com uma carta de cores e depois com o [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), que lê o frasco no lugar do olho e envia o valor (valores de exemplo):

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Dosagem assistida numa ReefDose, num Reefdoser EVO e numa bomba Chihiros"/>

### 4. Fila

As doses que ainda faltam hoje, dos programas único, 24 horas e temporizador das cabeças cujo programa está ativo (um programa personalizado é a própria bomba que o reparte: não é listado).

## Tarefas de manutenção (ReefTank)

| Tarefa               | Por omissão | Intervalo                                          |
| -------------------- | ----------- | -------------------------------------------------- |
| Calibração da cabeça | 4 semanas   | 1 a 26 semanas — feita sozinha após uma calibração |
| Troca do tubo        | 6 meses     | 1 a 24 meses                                       |

## Chaves de tradução

O cartão e o ReefTank encontram as entidades da integração chihiros pelas suas chaves de tradução. `scripts/check_third_party.py` verifica-as no seu repositório a cada commit e todas as semanas (workflow _Third-party translations_, que abre um pull request quando uma chave foi renomeada a montante).
