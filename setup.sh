#! /usr/bin/bash

#enable redis
echo "starting redis...";

if [ "$(docker ps -aq -f name=gros-redis)" ]; then
    docker start gros-redis >/dev/null
else
    docker run -d --name gros-redis -p 6379:6379 --restart unless-stopped redis >/dev/null
fi

echo "redis is up"
