##Poetry project

#Add dependency
poetry add pywaves


#Swap python version
pyenv install 3.10
pyenv local 3.10
poetry env use python3.10


#Run the project
poetry run flask --debug run

--debug => hot reload


#Updating requirements.txt
poetry export -f requirements.txt  --output requirements.txt
