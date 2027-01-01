import data from './data.json'
import {records} from './topics'
export const {names,labs,order,study,qa,nodes,project}=data
export const topics=records.map(r=>r[3].split(';').map(x=>x.split('=')))
export const categories=['Fundamentals','Intermediate','Advanced','Scenario','Troubleshooting']
export const path=order.slice(0,19)
export const inputs=[
'git diff --cached','docker inspect web','kubectl describe deployment web','journalctl -u web -n 50','bash -n backup.sh','gh pr checks 42','mvn dependency:tree','java -jar jenkins-cli.jar console web 88','gh run view 804 --log-failed','terraform plan','ansible-playbook web.yml --check','aws sts get-caller-identity','helm template web ./web','argocd app diff checkout','up{job="web"}','count by (job) (up)','mvn verify','mvn help:effective-pom','curl localhost:9200/_cat/indices']
export const signal=[
'local and remote commit IDs, staged diff and CI result','the image digest, published ports and HTTP result','desired replicas, events, ready endpoints and HTTP results','service status, file modes and application response','exit status, argument boundaries and captured stderr','required checks, approvals and the head commit','the dependency tree and clean verification report','the failing stage log and agent workspace','the run ID and downloaded artifact name','the selected workspace, state addresses and planned changes','the host list, predicted changes and second-run recap','the role, region, target health and traffic metrics','rendered resources, revision history and endpoint health','the Git revision, sync diff and resource health','target status, sample age and traffic rate','raw query output, dashboard variables and time range','report paths, project key and gate status','the version, repository policy and downloaded checksum','raw event time, indexed timestamp and query range']
export function question(i:number,n:number){
const [term,def]=topics[i][n%10], [other,d2]=topics[i][(n+1)%10],s=study[i],r=labs[i][n%5],k=n%10
if(n===10)return qa[i]
if(n===20)return s.slice(1,3)
if(n>=40){
const pairs=[
['What evidence would you collect first?',s[4]+' → '+s[5]],['Which second check isolates the cause?',s[6]+' → '+s[7]],['How do you interpret this finding? '+s[7],s[8]+' → '+s[9]],['What recovery check should follow?',s[10]+' → '+s[11]],['What belongs in the prevention plan?',s[12]],['What would you put in an incident handoff?',s[5]+'. '+s[7]+'. Action: '+s[8]+'. Next: '+s[10]],['Which evidence would you compare before and after mitigation?',s[5]+' vs '+s[11]+'. Also compare '+signal[i]+'.'],['How would you test the proposed correction in isolation?', 'Reproduce with '+s[4]+' in a disposable environment. Try '+s[8]+', then inspect '+s[10]+'.'],['What would you check if the problem returned?', 'Repeat '+s[6]+'. Review '+signal[i]+' for drift. '+s[12]],['Explain the recovery in under 60 seconds.',s[7]+'. '+s[9]+'. Verification: '+s[11]+'. '+s[12]]]
return [s[3]+' '+pairs[k][0],pairs[k][1]]
}
if(n>=30)return [k<5?'In the practice environment, how would you complete this task? '+r[1]:'Your teammate ran '+r[3]+' and saw '+(r[4]||'no output')+'. How would you interpret it?',r[2]+' Run '+r[3]+'. '+r[5]]
if(n>=20)return ['During a change review, how would you validate the role of '+term+' without confusing it with '+other+'?',term+' '+def+'. '+other+' '+d2+'. Compare '+signal[i]+' before and after one isolated change.']
if(n>=10)return ['How do '+term+' and '+other+' differ in '+names[i]+'?',term+' '+def+'. '+other+' '+d2+'.']
return ['What purpose does '+term+' serve in '+names[i]+'?',term+' '+def+'.']
}
export const plans=[
['Banking release','Protect payment consistency through a release.',[5,7,6,16,1,2],'Declined transactions rise after a rollout. Compare versions, halt promotion and verify an approved test payment before resuming.'],
['E-commerce infrastructure','Provision staging without replacing the database.',[11,9,10,3],'A plan proposes replacement. Check identity, address changes and state before continuing.'],
['Microservices on EKS','Roll out the inventory service with a chart.',[11,1,12,2,13],'An image cannot be pulled. Inspect Pod events, registry access and the deployed tag.'],
['Monitoring','Measure the checkout error ratio and page the owner.',[14,15],'A panel shows zero during an outage. Confirm scrapes, traffic and the label filters before declaring recovery.'],
['Central logging','Trace a failed request across a service boundary.',[3,18],'Events are outside the search interval. Compare source time with stored UTC.'],
['GitOps','Promote a reviewed digest between environments.',[0,8,13],'Manual edits keep reverting. Repair the source manifest and check health after sync.'],
['Disaster recovery','Rehearse a regional failover in a sandbox.',[11,9,14],'Restore an isolated backup, verify the latest transaction timestamp, measure elapsed recovery time and compare with RPO and RTO targets before DNS cutover.'],
['Automation','Make a repeatable backup check.',[3,4,10],'Backup paths contain spaces. Quote variables, verify the exit code and repeat the check across hosts.']
] as [string,string,number[],string][]
export const snippets=[
['Dockerfile','FROM nginx:alpine\nCOPY index.html /usr/share/nginx/html/\nEXPOSE 80','Serve index.html from Nginx. Include the base image, file copy and documented port.'],
['deployment.yaml','apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: web\n  template:\n    metadata:\n      labels:\n        app: web\n    spec:\n      containers:\n        - name: web\n          image: nginx:alpine','Write a three-replica Deployment with matching web labels.'],
['main.tf','terraform {\n  required_version = ">= 1.5.0"\n}\nvariable "environment" {\n  type = string\n  default = "stage"\n}\noutput "target" {\n  value = var.environment\n}','Define a string environment variable and expose it as an output.'],
['Jenkinsfile','pipeline {\n  agent any\n  stages {\n    stage("Verify") {\n      steps {\n        sh "mvn verify"\n      }\n    }\n  }\n}','Create a declarative verification stage using Maven.']]
