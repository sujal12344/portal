# Poetry project
* Must have installed python 3.10.x

## Step 1: Install poetry
* python3 -m pip install poetry

## Step 2: Install the dependencies
* poetry install

## Step 3: Run the project
* poetry run flask --debug run


## Observations:
The old readme includes instructions like use pyenv to change the python version.
the old instructions:
### Add dependency
poetry add pywaves

#### Swap python version
pyenv install 3.10
pyenv local 3.10
poetry env use python3.10

#### Run the project
poetry run flask --debug run

--debug => hot reload

#### Updating requirements.txt
poetry export -f requirements.txt --output requirements.txt
