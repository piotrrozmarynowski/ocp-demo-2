# ocp-demo-2

Aplikacja demo do uruchomienia w openshift, wersja z manifestami YAML (`k8s/`).

Pokazuje "Hello world" + datę i czas uruchomienia.

## Instalacja

```bash
git clone https://github.com/piotrrozmarynowski/ocp-demo-2.git
cd ocp-demo
oc new-project ocp-demo-2
oc apply -f k8s/
oc new-build --name=ocp-demo-2 --binary --strategy=docker
oc start-build ocp-demo-2 --from-dir=. --follow
oc get route ocp-demo-2
```

Zmiana po wdrożeniu, bez edycji pliku:

```bash
oc scale deployment/ocp-demo-2 --replicas=3
oc set resources deployment/ocp-demo-2 --requests=cpu=100m,memory=128Mi --limits=cpu=500m,memory=256Mi
oc get pods
```
