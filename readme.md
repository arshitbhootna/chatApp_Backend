Command for running rabbitMq on Docker using terminal = "docker run -d --hostname rabbitmq-host --name rabbitmq-container -e RABBITMQ_DEFAULT_USER=admin -e RABBITMQ_DEFAULT_PASS=admin123 -p 5672:5672 -p 15672:15672 rabbitmq:3-management
"
Command for running all other backend servers like chat , user , mail is "npm run dev"
Command for running all other frontend like chat , user , mail is "npm run dev"