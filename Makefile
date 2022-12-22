NAME := operator-dashboard
REPO ?= 964755588700.dkr.ecr.us-west-2.amazonaws.com
REPO_URL ?= $(REPO)/markertrax/operator-dashboard/
BUILD_ARGS:= $(BUILD_ARGS)
VERSION ?= _local
CONTEXT ?= local
BUILDS=acres baldinis ellis ellis-ren emerald gli graton gsr markertrax quickplay quikcash stn
PROJECT ?= all
TAGS ?=
THIS_FILE := $(lastword $(MAKEFILE_LIST))
POSSIBLE_CACHE ?= $(VERSION) $(TAGS) dev rc master latest local

all: $(BUILDS)
docker: base $(BUILDS)

PROJECT_FOLDER=$(PROJECT)
ifeq ($(PROJECT),all)
PROJECT_FOLDER=
endif
GIT_SHA = $(shell git rev-parse HEAD)
GIT_STATUS = $(shell git status $(PROJECT_FOLDER) --porcelain)
ifneq ("$(GIT_STATUS)","")
GIT_SHASUFFIX=-dirty
endif
ifeq ("$(VERSION)","_local")
VERSION=$(GIT_SHA)$(GIT_SHASUFFIX)
endif

_validate_project:
ifneq ($(findstring $(PROJECT),"$(BUILDS) all"), $(PROJECT))
	@echo "Project $(PROJECT) not found"
	@exit 1
endif

$(BUILDS): _validate_project dockercheck
	DOCKER_BUILDKIT=1 docker build $(BUILD_ARGS) $(foreach t,$(POSSIBLE_CACHE), --cache-from $(REPO_URL)$@:$t)  --ssh default --build-arg BUILDKIT_INLINE_CACHE=1 --build-arg BUILD_SHA=$(VERSION) --build-arg BUILD_BRANDING=$@ -t $(REPO_URL)$@:$(VERSION) -f Dockerfile .
	$(foreach tag,$(TAGS), docker tag $(REPO_URL)$@:$(VERSION) $(REPO_URL)$@:${tag} ; )

test: _validate_project dockercheck
ifeq ($(PROJECT),all)
	$(foreach build,$(BUILDS), docker run -i $(REPO_URL)$(build):$(VERSION) npm run test -- --ci --reporters=default --reporters=jest-junit && ) /bin/true
else
	docker run -i $(REPO_URL)$(PROJECT):$(VERSION) npm run test -- --ci --reporters=default --reporters=jest-junit
endif

awscheck:
	@which aws >/dev/null; \
	if [ $$? -ne 0 ] ; then \
		echo 'aws binary not found. Please install using: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-install.html' ; \
		exit 1 ; \
	fi

dockercheck:
	@which docker >/dev/null; \
	if [ $$? -ne 0 ] ; then \
		echo 'docker binary not found. Please install from: https://www.docker.com/community-edition' ; \
		exit 1 ; \
	fi

kubectlcheck:
	@which kubectl >/dev/null; \
	if [ $$? -ne 0 ] ; then \
		echo 'kubectl binary not found. Please: "brew install kubernetes" or "sudo snap install kubectl --classic"' ; \
		exit 1 ; \
	fi

login: dockercheck awscheck loadenv
	@(aws ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin 964755588700.dkr.ecr.us-west-2.amazonaws.com) 2> /dev/null || `aws ecr get-login --no-include-email --region us-west-2` ;
	@if [ $$? -ne 0 ] ; then \
		echo 'AWS ECR login failed. Please instal the aws cli tools and run "aws configure" to set your credentials' ; \
		exit 1 ; \
	fi

loadenv:
-include .makerc
export

createrepos: awscheck
	$(foreach build,$(BUILDS), aws ecr create-repository --region=us-west-2 --repository-name markertrax/operator-dashboard/$(build) --image-scanning-configuration scanOnPush=true ; )

_set_project_label:
PROJECT_LABEL=`echo "$(PROJECT)" | sed -e 's|/|-|g'`

push: _validate_project login
ifeq ($(PROJECT),all)
	$(foreach build,$(BUILDS), docker push $(REPO_URL)$(build):$(VERSION) && $(foreach tag,$(TAGS), docker push $(REPO_URL)$(build):${tag} && ) ) /bin/true
else
	docker push $(REPO_URL)$(PROJECT):$(VERSION)
	$(foreach tag,$(TAGS), docker push $(REPO_URL)$(PROJECT):${tag} ; )
endif

.PHONY: docker build base _configure_context _determine_version _set_tag _set_secret_credentials  _set_project_label _validate_project $(BUILDS) test dockercheck awscheck login push

