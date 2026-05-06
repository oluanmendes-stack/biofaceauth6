
# 3. Especificações do Projeto

Este documento detalha a especificação de requisitos para a Sprint 2 do projeto BioFace Auth, um sistema de autenticação baseado em reconhecimento facial que utiliza inteligência artificial. A Sprint 2 foca na implementação dos módulos essenciais de captura de imagens faciais, processamento biométrico, armazenamento seguro e o mecanismo inicial de autenticação, além das funcionalidades básicas de gerenciamento de usuários pelo administrador. O objetivo é construir a base robusta para um sistema de autenticação seguro e eficiente, conforme delineado no Plano de Gerenciamento de Projeto da Sprint 1.

---

# 3.1 Requisitos Funcionais

## Tabela de Requisitos Funcionais

| ID    | Descrição do Requisito | Prioridade |
|-------|------------------------|------------|
| RF-01 | Cadastrar um novo usuário através da captura de múltiplas imagens faciais via aplicativo mobile. | ALTA |
| RF-02 | Processar as imagens faciais capturadas para extrair características biométricas únicas utilizando algoritmos de IA. | BAIXA |
| RF-03 | Armazenar as características biométricas extraídas de forma criptografada em um banco de dados seguro. | BAIXA | 
| RF-04 | Realizar o login do usuário através do reconhecimento facial, comparando a face capturada em tempo real com as características biométricas armazenadas. | ALTA |
| RF-05 | Permitir ao Administrador do Sistema visualizar, adicionar, editar e remover usuários cadastrados. | MÉDIA |
| RF-06 | Fornecer feedback visual ao usuário durante o processo de captura e reconhecimento facial (ex: quadro verde para sucesso, vermelho para falha). | ALTA |

---

# 3.2 Histórias de Usuário

| Ator    | Eu como... | Quero... | Para que... |
|---------|------------|----------|-------------|
| Usuário comum | Atleta que participou da corrida | Cadastrar minha face através de uma selfie no aplicativo |O sistema consiga identificar meu rosto automaticamente nas fotos tiradas durante o percurso.|
| Usuário comum | Usuário que busca seus registros da prova | Encontrar todas as fotos onde fui reconhecido facialmente enquanto corrida | Eu possa selecionar e baixar minhas fotos de ação de forma rápida, sem precisar buscar manualmente pelo número de peito. |
| Administrador do sistema | Gestor da plataforma de fotos |Processar o reconhecimento facial em imagens de atletas em movimento | Eu possa organizar as galerias automaticamente e facilitar a entrega das fotos para os clientes corretos.|

---

# 3.3 Requisitos Não Funcionais

## Tabela de Requisitos Não Funcionais

| ID     | Descrição do Requisito | Categoria |
|--------|------------------------|------------|
| RNF-01 | Garantir a confidencialidade e integridade dos dados biométricos armazenados, utilizando criptografia forte. | Segurança |
| RNF-02 | Assegurar que o tempo médio para autenticação facial não exceda 1 segundo em condições ideais. | Desempenho |
| RNF-03 | Garantir que o sistema seja tolerante a falhas parciais (ex: falha de uma câmera) e continue operando com funcionalidades reduzidas. | Confiabilidade |
| RNF-04 | Assegurar que o aplicativo mobile de captura seja compatível com as últimas duas versões dos sistemas operacionais Android e iOS. | Usabilidade |

---

# 3.4 Restrições do Projeto

## Tabela de Restrições

| ID  | Restrição |
|-----|-----------|
| R-01 | A solução de IA para reconhecimento facial deve ser baseada em modelos pré-treinados de código aberto (ex: FaceNet, ArcFace) para otimização de tempo e recursos. |
| R-02 | O desenvolvimento do aplicativo mobile deve ser realizado utilizando frameworks cross-platform (ex: React Native, Flutter). |
| R-03 | O banco de dados para armazenamento de características biométricas deve ser um NoSQL (ex: MongoDB, Cassandra) para escalabilidade e flexibilidade. |

---
## 3.5 Regras de Negócio

 A tabela abaixo deve ser preenchida com as regras de negócio que **impactam seu projeto**. Os textos no quadro são apenas ilustrativos.

|ID    | Regra de Negócio                                                       |
|-------|-----------------------------------------------------------------------|
|RN-01 | Para o cadastro inicial, o sistema deve exigir a captura de no mínimo 3 imagens faciais do usuário em diferentes ângulos. |
|RN-02 | Em caso de 3 tentativas consecutivas de autenticação facial falhas, o sistema deve bloquear o acesso e solicitar um método de autenticação alternativo (ex: senha). |
|RN-03 | O sistema deve confirmar que o usuário é uma pessoa real e presente no momento, impedindo o uso de fotos para enganar o reconhecimento facial. |
