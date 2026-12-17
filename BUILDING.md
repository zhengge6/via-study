# Build your own VIA Study studio · 搭建自己的研习社

## Run locally · 本地运行

Choose **Use this template** on GitHub, or clone the repository. From the repository root:

```sh
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). Python only serves the static files; a different static server or host works too. No package install, backend, credentials or cloud service is needed. Markmap and D3 are bundled with their notices in [`vendor/markmap/`](vendor/markmap/).

## Author a course · 新建一门课

1. Copy an example in [`course-data.js`](course-data.js) and choose a unique course ID.
2. Set the review mode: `final`, `entrance` or `general`. Choose which modules to show.
3. Add chapters, concepts, term explanations, visualizations and questions. Link questions via `conceptIds`; the reverse links are derived from the same data.
4. Record the source and clearly distinguish self-authored practice from actual exam questions. Include third-party materials only with appropriate permission.

See [COURSE-SCHEMA.md](COURSE-SCHEMA.md) for fields and examples. Keeping the same course ID preserves existing browser progress. Progress stays in the current browser; drafts that have not been submitted are session-only. Links to external materials open outside the study site.

## Files · 文件

| File | Purpose |
| --- | --- |
| `course-data.js` | Course content and source references |
| `engine.js` | Validation, routing and objective-question checking |
| `studio.js` | Interface and in-place study cards |
| `visuals.js` | Flow diagrams, tables and timelines |

```sh
node --test engine.test.cjs sample-data.test.cjs
```
