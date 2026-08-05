# Especificação - Document Management System (DMS)

## 1. Objetivo

Entregar um sistema web para gestão de documentos que permita upload, listagem e download por identificador, com associação simples por usuário e armazenamento local de arquivos.

## 2. Escopo

### Dentro do escopo

- Upload de documentos via API.
- Listagem de documentos enviados.
- Download de documento por identificador.
- Associação simples de documentos a usuário (owner).
- Interface frontend para consumir a API do backend.

### Fora do escopo

- Armazenamento em nuvem (S3, GCS, Azure Blob ou similares).
- Versionamento de documentos.
- Banco de dados persistente nesta fase.
- Controle avançado de permissões e compartilhamento.

## 3. Requisitos funcionais

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RF-01 | O usuário pode enviar um documento | Dado um arquivo válido, quando enviar para POST /upload, então o sistema retorna 201 com os metadados do documento criado |
| RF-02 | O usuário pode listar documentos enviados | Quando chamar GET /documents, então o sistema retorna 200 com uma lista de metadados |
| RF-03 | O usuário pode baixar um documento pelo identificador | Dado um id existente, quando chamar GET /documents/:id/download, então o sistema retorna 200 com o binário do arquivo |
| RF-04 | O sistema registra o dono do documento | No upload, o campo owner é armazenado nos metadados |
| RF-05 | O sistema permite filtro simples por usuário | Quando chamar GET /documents?owner=<valor>, então retorna somente documentos do owner informado |
| RF-06 | O sistema trata erros de uso comum | Upload sem arquivo retorna 400; download com id inexistente retorna 404 |

## 4. Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| RNF-01 | Arquivos devem ser gravados no filesystem local da aplicação, em backend/storage |
| RNF-02 | Upload deve utilizar multer com diskStorage |
| RNF-03 | Metadados dos documentos devem permanecer em memória nesta fase |
| RNF-04 | Configurações devem seguir 12-Factor App via variáveis de ambiente |
| RNF-05 | Backend deve respeitar Clean Architecture simples em camadas |
| RNF-06 | Tratamento de erros deve ser consistente com status HTTP apropriado |

## 5. Modelo de dados (metadados do documento)

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| id | string | Sim | Identificador único do documento |
| originalName | string | Sim | Nome original do arquivo enviado |
| filename | string | Sim | Nome físico do arquivo salvo no storage |
| mimeType | string | Sim | Tipo MIME do arquivo |
| size | number | Sim | Tamanho do arquivo em bytes |
| storagePath | string | Sim | Caminho local onde o arquivo foi salvo |
| uploadedAt | string | Sim | Data/hora do upload no formato ISO 8601 |
| owner | string | Sim | Identificador do usuário dono do documento |

## 6. Contratos de API

### 6.1 POST /upload

Objetivo: realizar upload de um documento e criar metadados.

Entrada:
- Content-Type: multipart/form-data
- Campo de arquivo: file
- Campo opcional: owner

Saída de sucesso:
- Status: 201 Created
- Body (exemplo):

```json
{
  "id": "doc_123",
  "originalName": "contrato.pdf",
  "filename": "1723130000000-contrato.pdf",
  "mimeType": "application/pdf",
  "size": 245901,
  "storagePath": "backend/storage/1723130000000-contrato.pdf",
  "uploadedAt": "2026-08-05T14:00:00.000Z",
  "owner": "user-1"
}
```

Erros esperados:
- 400 Bad Request: arquivo ausente ou inválido
- 413 Payload Too Large: arquivo acima do limite configurado
- 500 Internal Server Error: falha inesperada no processamento do upload

### 6.2 GET /documents

Objetivo: listar metadados de documentos.

Entrada:
- Query opcional: owner

Saída de sucesso:
- Status: 200 OK
- Body (exemplo):

```json
[
  {
    "id": "doc_123",
    "originalName": "contrato.pdf",
    "filename": "1723130000000-contrato.pdf",
    "mimeType": "application/pdf",
    "size": 245901,
    "storagePath": "backend/storage/1723130000000-contrato.pdf",
    "uploadedAt": "2026-08-05T14:00:00.000Z",
    "owner": "user-1"
  }
]
```

Erros esperados:
- 500 Internal Server Error: falha inesperada na listagem

### 6.3 GET /documents/:id/download

Objetivo: baixar o conteúdo binário de um documento existente.

Entrada:
- Parâmetro de rota: id

Saída de sucesso:
- Status: 200 OK
- Body: conteúdo binário do arquivo
- Headers esperados:
  - Content-Type: conforme tipo do arquivo
  - Content-Disposition: attachment; filename="<nome-original>"

Erros esperados:
- 404 Not Found: documento não encontrado
- 404 Not Found: arquivo local ausente para metadado existente
- 500 Internal Server Error: falha inesperada no download

### 6.4 Formato padrão de erro

```json
{
  "error": "Mensagem de erro",
  "code": "ERROR_CODE"
}
```

## 7. Decisões arquiteturais

- Backend em Node.js + Express (CommonJS).
- Arquitetura em camadas no backend:
  - routes: define endpoints e middlewares de rota
  - controllers: trata request/response e validação básica
  - services: concentra regras de negócio
  - repositories: persistência local e metadados em memória
- Fluxo obrigatório de dependências: routes -> controllers -> services -> repositories.
- Frontend em React + Vite, consumindo backend por /api (proxy em desenvolvimento).
- Armazenamento de arquivos estritamente local via multer diskStorage em backend/storage.

## 8. Plano de execução

1. Estruturar o backend por camadas (routes, controllers, services, repositories) e integrar no app principal.
2. Implementar upload com multer diskStorage e gravação de arquivos em backend/storage.
3. Implementar repositório de metadados em memória com operações de criação, listagem, busca por id e filtro por owner.
4. Implementar regras de negócio no service para upload, listagem e download, incluindo validações e erros de domínio.
5. Expor os contratos HTTP dos endpoints POST /upload, GET /documents e GET /documents/:id/download.
6. Implementar middleware global de tratamento de erros para padronizar respostas JSON de falha.
7. Cobrir backend com testes automatizados de integração para cenários de sucesso e erro.
8. Integrar frontend com o backend via /api para upload, listagem e download.
9. Validar requisitos funcionais e não funcionais definidos nesta especificação.
