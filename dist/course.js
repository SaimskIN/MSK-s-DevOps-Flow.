// Lab header: name, interview question, answer. Steps: goal, command, output, takeaway.
const course=`Linux|Why can a running process still be unavailable?|It might listen on the wrong port or fail a health check. Test the endpoint too.
Find the working directory|pwd|/srv/web|Relative paths start here.
Inspect the service files|ls -l|drwxr-xr-x logs   -rwxr-xr-x server|The x bit allows execution.
Find the latest startup error|tail -n 2 logs/web.log|Bind failed on 8080. Retrying on 8081.|The fallback port differs from the expected port.
Identify the listening port|ss -ltn|LISTEN 0 128 127.0.0.1:8081|Only clients on this host can connect directly.
Verify the fallback endpoint|curl localhost:8081/health|OK|Update the upstream port or resolve the conflict before restoring traffic.

Bash|Why check the exit code?|Programs use zero for success. Pipelines can branch on nonzero status.
Inspect the health script|cat check.sh|curl -fsS localhost:8081/health|The f flag makes HTTP errors fail the check.
Check syntax without running|bash -n check.sh|No syntax errors|Syntax checks cannot confirm network access.
Run the script|bash check.sh|OK|Run the check in a separate shell.
Read its exit status|echo $?|0|Read this immediately after the command.
Gate the next action|bash check.sh && echo ready|OK ready|The second command runs only on success.

GitHub|How is a pull request different from a push?|A push updates a remote branch. A pull request proposes merging changes and collects reviews.
Check the feature branch|git branch --show-current|health|This lab starts with a committed fix.
Publish the feature branch|git push -u origin health|Tracking origin/health|Tracking connects local and remote branches.
Open a review|gh pr create --base main --title Health --body Fix|Pull request #42|The base branch is the merge destination.
Inspect required checks|gh pr checks 42|test passed • lint passed|The lab reviewer has also approved the change.
Merge as one commit|gh pr merge 42 --squash|Merged #42|Squashing combines the changes into one commit on main.

Maven|How do package and install differ?|Package builds the artifact. Install also puts it in your local Maven repository.
Find the project definition|ls|pom.xml src|The POM defines dependencies and plugins.
Remove stale outputs|mvn clean|Deleted target|Start from a clean build.
Compile the Java service|mvn compile|Compiled 8 files|Classes go to target/classes.
Run unit tests|mvn test|12 passed|A failed test normally stops the build.
Package the service|mvn package|target/web-1.0.jar|Maven runs earlier lifecycle phases before packaging.

Jenkins|What does a Jenkins agent do?|It provides an execution environment and workspace for pipeline steps.
Inspect the pipeline|cat Jenkinsfile|Stages: Checkout → Test → Package|This lab provides an authenticated Jenkins CLI jar.
Start a build|java -jar jenkins-cli.jar build web|Queued #18|The job waits for an available agent.
Read the failing stage|java -jar jenkins-cli.jar console web 18|Test failed: port 8080 in use|A stale test process occupied the agent port.
Retry on a clean agent|java -jar jenkins-cli.jar build web -s|Build #19 SUCCESS|The lab recycled the agent. Repeated conflicts need isolated test ports.
Verify the artifact|java -jar jenkins-cli.jar console web 19|Archived web-1.0.jar|Archive outputs so other stages can retrieve them.

GitHub Actions|What is a runner?|A machine that executes the steps in a workflow job.
Find the workflow|gh workflow list|CI active ci.yml|Workflow definitions live in .github/workflows.
Inspect its triggers|gh workflow view ci.yml --yaml|on: [push, workflow_dispatch]|Manual runs require the dispatch trigger.
Start CI on main|gh workflow run ci.yml --ref main|Dispatch requested|GitHub schedules a new run.
Locate the run ID|gh run list --limit 1|804 CI main in_progress|Confirm the branch before following the run.
Wait for success|gh run watch 804 --exit-status|Build ✓ Test ✓|A failed run returns a failing exit status.

Terraform|What does Terraform state track?|It maps resource addresses to real infrastructure objects and stores their attributes.
Read the planned resource|cat main.tf|Resource: aws_s3_bucket.logs|This lab uses a prepared provider and bucket prefix.
Install providers|terraform init|Initialized|Initialization prepares providers and the backend.
Check the configuration|terraform validate|Valid configuration|Validation does not check every cloud permission.
Save a reviewed plan|terraform plan -out=tfplan|1 to add, 0 to change, 0 to destroy|Check every proposed change before applying it.
Apply the saved plan|terraform apply tfplan|1 added: flowlab-logs-731|This is simulated. Real resources can incur charges.

Ansible|What does idempotent mean?|Applying the same desired state again should make no further changes.
List managed hosts|ansible-inventory --graph|web: app01 app02|Inventory defines the target group.
Check connectivity|ansible web -m ping|app01 pong • app02 pong|This checks Ansible access and Python support.
Preview package changes|ansible-playbook web.yml --check|2 hosts would change|Check mode depends on module support.
Apply the playbook|ansible-playbook web.yml|changed=2 failed=0|Both hosts now have Nginx.
Check repeatability|ansible-playbook web.yml|changed=0 failed=0|No further changes were required.

AWS|Why check your identity and region first?|The same CLI command can affect different accounts and regions depending on your configuration.
Verify the active role|aws sts get-caller-identity|Role: LabOperator|The simulated role can access the practice bucket.
Confirm the region|aws configure get region|ap-south-1|The lab operates in Mumbai.
Inspect the log bucket|aws s3 ls s3://flowlab-logs-731/|PRE archive/|A prefix groups keys in object storage.
Upload the deployment log|aws s3 cp deploy.log s3://flowlab-logs-731/|Uploaded deploy.log|The object key is deploy.log.
Verify metadata|aws s3api head-object --bucket flowlab-logs-731 --key deploy.log|ContentLength: 742|Check size without downloading the object.

Helm|How is a chart different from a release?|A chart is a template package. A release is an installed instance of that chart.
Validate the local chart|helm lint ./web|1 chart passed|Catch chart problems before installing.
Render the manifests|helm template web ./web|Deployment web • replicas: 1|Rendering lets you inspect the YAML locally.
Install the release|helm install web ./web|Revision 1 deployed|Helm records a release revision.
Scale through values|helm upgrade web ./web --set replicaCount=3|Revision 2 deployed|The chart uses replicaCount to render its Deployment.
Undo a faulty upgrade|helm rollback web 1|Revision 3 deployed|Rollback restores revision 1 settings as a new revision.

Argo CD|What is the difference between synced and healthy?|Synced compares desired and live manifests. Healthy describes runtime resource health.
List managed apps|argocd app list|web OutOfSync Healthy|A new image tag was committed to Git.
Inspect the drift|argocd app diff web|Live v1 → Git v2|A difference can produce a nonzero exit code.
Sync the release|argocd app sync web|Synced • Progressing|The cluster accepted the new desired state.
Wait for readiness|argocd app wait web --health|Healthy|The rollout has completed.
Check deployment history|argocd app history web|1 a73bc21 • 2 c15e891|Use the revision to trace the deployed change.

Prometheus|Why use rate on counters?|Counters accumulate events. Rate estimates the average increase per second and handles resets.
Check scrape health|up{job="web"}|1|This console accepts PromQL. One means the scrape succeeded.
Inspect total requests|http_requests_total{job="web"}|200: 12000 • 500: 300|Totals alone cannot reveal current traffic.
Calculate requests per second|sum(rate(http_requests_total[5m]))|50|This lab has one job. The window covers five minutes.
Measure server errors|sum(rate(http_requests_total{status="500"}[5m]))|2|Two requests per second failed recently.
Compute the error percentage|100 * sum(rate(http_requests_total{status="500"}[5m])) / sum(rate(http_requests_total[5m]))|4%|This exceeds the practice threshold of 2%.

Grafana|What is a Grafana data source?|A connection to a system such as Prometheus that supplies query results to panels.
Check the target in Explore|up{job="web"}|1|Use the Prometheus data source in this simulated query editor.
Plot the traffic rate|sum(rate(http_requests_total[5m]))|50 requests/s|Use a time series panel and requests per second units.
Split traffic by status|sum by (status) (rate(http_requests_total[5m]))|200: 48/s • 500: 2/s|Each label value becomes a separate series.
Check memory in MiB|process_resident_memory_bytes / 1048576|384 MiB|Units help distinguish bytes from mebibytes.
Highlight high memory|process_resident_memory_bytes / 1048576 > 350|web: 384|The query filters values above 350. An alert also needs an evaluation rule.

SonarQube|What is a quality gate?|A set of conditions evaluated on analysis results to decide if a release can proceed.
Inspect project settings|cat sonar-project.properties|sonar.projectKey=web|The lab has preconfigured authentication.
Run static analysis|sonar-scanner|Report submitted|Uploading a report does not mean the quality gate passed.
Inspect the gate|curl https://sonar.example/api/qualitygates/project_status?projectKey=web|ERROR: new coverage 65%|The project requires 80% coverage on new code.
Run the updated tests|mvn verify|Coverage report: 87%|The lab has added missing tests and configured JaCoCo.
Wait for the new gate|sonar-scanner -Dsonar.qualitygate.wait=true|Quality gate PASSED|CI can now continue.

Nexus|Why store a versioned artifact?|Teams can deploy the same tested binary across environments without rebuilding it.
Read publishing settings|cat pom.xml|Repository: releases • version 1.0|This lab has configured Maven credentials.
Build and publish|mvn deploy|Uploaded com/lab/web/1.0/web-1.0.jar|Deploy here publishes a package to Nexus.
Inspect the repository|curl https://nexus.example/service/rest/v1/search?name=web|com.lab:web:1.0|Search by component coordinates.
Download the published jar|curl -o copy.jar https://nexus.example/repository/releases/com/lab/web/1.0/web-1.0.jar|Downloaded 42 KB|Retrieve the exact release.
Compare with the build|cmp target/web-1.0.jar copy.jar|Identical|A successful comparison means the bytes match.

ELK Stack|How do the three components work together?|Logstash processes events, Elasticsearch indexes them and Kibana lets you explore them.
Inspect the input|tail -n 1 web.log|ERROR request=abc upstream timeout|A request ID links related events.
Check the Logstash configuration|bin/logstash -t -f web.conf|Configuration OK|The running pipeline parses the log fields.
Confirm indexing|curl localhost:9200/_cat/indices/web-logs|green open web-logs|The index is available to search.
Find error events|curl localhost:9200/web-logs/_search?q=level:ERROR|12 hits • request abc|Filter the search to the failing events.
Trace the request in Kibana|request_id : "abc"|12:01 GET /cart → 12:01 upstream timeout|Use this KQL filter in Discover to reconstruct the failure.

CI/CD pipeline|Why promote the same image across environments?|Rebuilding could introduce differences. Pinning a digest identifies the tested content.
Push the reviewed change|git push origin main|Commit c15e891 • CI started|This push triggers the configured workflow.
Check the build and tests|gh run watch 805 --exit-status|Maven tests passed • image web:c15e891 published|CI has also updated the staging manifest in Git.
Inspect the deployment change|argocd app diff staging|web:v1 → web:c15e891|Review the image before applying the manifest.
Deploy to staging|argocd app sync staging|Synced|The staging cluster begins replacing pods.
Verify the rollout|kubectl rollout status deployment/web -n staging|Successfully rolled out|Run smoke tests and review error rates before production.`
