# 4. Projeto da Solução

> **Aviso aos Squads (Software House)**
>
> Esta seção **não deve ser preenchida integralmente antes da codificação**.
> Trata-se de um **"Documento Vivo"**, que deverá ser atualizado **incrementalmente a cada Sprint**, refletindo fielmente o código real implementado.

---

## 4.1 Arquitetura da Solução (Sprint 1 e 2)

A solução **BioFace Auth** foi projetada com uma arquitetura em camadas, organizada para promover a separação de responsabilidades, a escalabilidade e a manutenibilidade do sistema. A arquitetura segue o modelo de **fatias verticais**, no qual cada funcionalidade perpassa todas as camadas, do front-end ao banco de dados, garantindo coesão e rastreabilidade entre os componentes.

O fluxo geral de comunicação entre os componentes segue a estrutura:

**Front-end → API (Back-end) → Banco de Dados**

### Componentes da Arquitetura

| Componente | Descrição |
|------------|----------|
| **Front-end** | Interface do usuário responsável pela interação com o sistema. Implementado com tecnologias web modernas (HTML, CSS e JavaScript), oferece telas de login, cadastro, autenticação facial e consulta de registros. |
| **API (Back-end)** | Camada de serviços que centraliza as regras de negócio, processa requisições do front-end e coordena a comunicação com o módulo biométrico e o banco de dados. Responsável por validações, autenticação e autorização. |
| **Módulo Biométrico** | Componente especializado no processamento de imagens faciais, responsável pela extração de características biométricas e comparação entre faces para validação da identidade do usuário. |
| **Banco de Dados** | Sistema de persistência que armazena dados cadastrais dos usuários, referências biométricas, logs de autenticação e metadados do sistema. |

### Diagrama de Arquitetura

```mermaid
flowchart LR

A[Atleta] --> B[Front-end Web / Mobile<br/>React • HTML • CSS • JavaScript]
C[Organizador] --> B

B -->|HTTP/HTTPS - JSON| D[API REST<br/>Node.js + Express]

D --> E[Módulo Biométrico<br/>Python + OpenCV]
D --> F[Banco de Dados Relacional<br/>PostgreSQL]

E --> D
F --> D
```

O sistema BioFace Auth adota uma arquitetura em camadas, composta por dois perfis principais de usuários: atletas, que utilizam o sistema para localizar suas fotos, e organizadores de eventos esportivos, responsáveis pelo gerenciamento das informações.

O acesso ao sistema é realizado por meio de uma interface front-end web ou mobile, desenvolvida com React, HTML, CSS e JavaScript. A comunicação com o back-end ocorre via protocolo HTTP/HTTPS, utilizando APIs REST e troca de dados no formato JSON.

O back-end, implementado em Node.js com Express, é responsável por receber e processar as requisições, aplicar as regras de negócio e intermediar a comunicação com o módulo biométrico.

O módulo biométrico executa o reconhecimento facial dos atletas a partir das imagens enviadas, utilizando técnicas de visão computacional, implementado com Python e bibliotecas como OpenCV.

A persistência dos dados é realizada em um banco de dados relacional PostgreSQL, responsável por armazenar informações dos usuários, registros de autenticação e referências das imagens processadas.


### Fluxo de Autenticação Facial

1. O usuário acessa o sistema e solicita autenticação.
2. O front-end captura a imagem facial do usuário através de dispositivo de câmera.
3. A imagem é enviada para o back-end via API.
4. O módulo biométrico processa a imagem e extrai as características faciais.
5. As características são comparadas com os registros armazenados no banco de dados.
6. O back-end retorna o resultado da autenticação para o front-end.
7. O sistema exibe o resultado ao usuário (sucesso ou falha).

---

## 4.2 Tecnologias Utilizadas (Sprint 1)

| Dimensão | Tecnologia Escolhida |
|----------|---------------------|
| Banco de Dados (SGBD) | PostgreSQL |
| Back-end (API) | Node.js + Express |
| Front-end / Mobile | HTML, CSS, JavaScript ou React |
| Módulo Biométrico | Python + OpenCV |
| Hospedagem / Deploy | Railway / Render / Vercel |
| Gestão e Versionamento | GitHub e GitHub Projects (Kanban) |

**Observação:**
- GitHub Pages não executa back-end.
- Utilize apenas tecnologias realmente implementadas.

---

## 4.3 Wireframes ou Mockups (A partir da Sprint 2)

Os wireframes e mockups do BioFace Auth foram desenvolvidos para representar a estrutura e a interface das principais telas do sistema, garantindo organização, clareza na navegação e consistência visual.
A seguir, são apresentados os protótipos das telas relacionadas às funcionalidades implementadas nesta sprint.

### Tela de Cadastro 

Esta tela permite o registro de novos usuários (atletas ou organizadores).
No wireframe, são apresentados os campos essenciais para coleta de dados, priorizando a estrutura da informação.

<img width="1696" height="2528" alt="wireframe_cadastro_dados" src="https://github.com/user-attachments/assets/32bb7da9-af1b-42d6-ad8b-37d4ad79b0be" />|<img width="1696" height="2528" alt="mockup_cadastro_dados" src="https://github.com/user-attachments/assets/08d83e38-f096-4dea-a6db-6b3f6624f0fa" />


### Tela de Autenticação Facial

Esta tela é responsável pela captura da imagem do usuário para autenticação.
Essa funcionalidade é o núcleo do sistema, permitindo identificar o atleta por meio de suas características faciais.

<img width="1696" height="2528" alt="wireframe_cadastro" src="https://github.com/user-attachments/assets/7ff2c7a4-7f85-4044-8e7e-ed883f3cc799" />|<img width="1696" height="2528" alt="mockup_cadastro" src="https://github.com/user-attachments/assets/3242573c-af5c-4de1-b571-20ba84a7493b" />


### Tela de Login

A tela de login permite o acesso ao sistema por meio de credenciais tradicionais.

<img width="1696" height="2528" alt="wireframe_login" src="https://github.com/user-attachments/assets/92134d3a-ecf8-4702-8c8d-f372206866fb" />|<img width="1696" height="2528" alt="mockup_login" src="https://github.com/user-attachments/assets/5c698e86-03e4-4788-a875-5c2b005d7d7e" />


### Tela Inicial

A tela inicial funciona como ponto de navegação após o login.
Nela, o usuário pode acessar rapidamente as funcionalidades disponíveis no sistema.

<img width="1696" height="2528" alt="wireframe_inicio_logado" src="https://github.com/user-attachments/assets/d27ff501-909d-4844-8ba9-5e3e298f510b" />|<img width="1696" height="2528" alt="mockup_inicio_logado" src="https://github.com/user-attachments/assets/377bd053-027b-4c42-ae4d-87303bfc44da" />

### Tela de Resultado 

Esta tela exibe os resultados do reconhecimento facial, apresentando as fotos associadas ao usuário identificado.
Essa tela é essencial para o objetivo do sistema, permitindo que o atleta encontre suas fotos de forma rápida.

<img width="1696" height="2528" alt="wireframe_dashboard" src="https://github.com/user-attachments/assets/629cee0d-f05c-4dc7-b707-69a38ea98515" />| <img width="1073" height="1600" alt="WhatsApp Image 2026-04-22 at 08 16 41" src="https://github.com/user-attachments/assets/474bc865-1ce8-4f6d-91fe-59e083618a93" />



### Tela Administrativa / Consulta

Essa funcionalidade oferece controle e gestão das informações do sistema.

<img width="2528" height="1696" alt="wireframe_admin" src="https://github.com/user-attachments/assets/7a955b1b-79ec-43e0-8991-87024a9dcd2e" />|<img width="1536" height="1024" alt="admin" src="https://github.com/user-attachments/assets/687254a1-786f-4d5b-8e60-133d6c4969a6" />



## 4.4 Modelagem de Dados (Sprint 2 e 3)

Esta seção descreve a estrutura do banco de dados utilizado pelo sistema, incluindo o modelo conceitual, o esquema relacional e o modelo físico implementado.

### 4.4.1 Script Físico (Entrega na Sprint 2 - MVP)

#### Para Banco Relacional (SQL)

O script físico deve conter:
- Criação das tabelas ou coleções
- Definição de chaves primárias (PK)
- Definição de chaves estrangeiras (FK)
- Relacionamentos entre tabelas
- Restrições e índices necessários

#### Para Banco NoSQL (MongoDB)

O modelo físico deve exibir:
- Tabelas ou coleções existentes
- Atributos com seus respectivos tipos de dados
- Chaves Primárias (PK)
- Chaves Estrangeiras (FK)
- Relacionamentos entre tabelas
- Restrições implementadas (quando aplicável)

---

### Requisitos Obrigatórios

- O diagrama deve representar fielmente o banco já implementado.
- Deve refletir exatamente o que foi criado nas Sprints 2 e 3.
- Não incluir tabelas que não existam no código.
- Deve contemplar o controle de acesso de usuários, quando implementado.
- Deve respeitar as convenções e restrições da plataforma utilizada.

---

### Representação do Modelo Físico de Dados

O grupo deverá inserir aqui a imagem do diagrama físico de dados.

---

**Ferramentas Sugeridas**
- SQL: Workbench, pgAdmin, Azure Data Studio
- NoSQL: MongoDB Compass, DBeaver
- Modelagem: Draw.io, Lucidchart, DBDiagram.io
