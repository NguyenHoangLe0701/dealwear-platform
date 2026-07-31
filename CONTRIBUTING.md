# Contributing to DealWear Platform

First off, thank you for considering contributing to DealWear! It's people like you that make DealWear such a great platform. We welcome contributions from everyone.

## Where do I go from here?

If you've noticed a bug or have a feature request, make sure to check our [Issues](../../issues) to see if someone else has already created a ticket. If not, go ahead and [make one](../../issues/new/choose)!

## Fork & create a branch

If this is something you think you can fix, then fork DealWear and create a branch with a descriptive name.

A good branch name would be (where issue #325 is the ticket you're working on):

```shell
git checkout -b 325-add-affiliate-dashboard
```

## Local Development Setup

To set up your local development environment:

1. **Backend**: Make sure you have Java 21 and Maven installed. Run `mvn clean install` to build the microservices.
2. **Frontend**: Navigate to `frontend/my-app`, run `npm install`, and then `npm run dev`.
3. **Infrastructure**: Use `docker-compose -f docker-compose.prod.yml up -d` to spin up PostgreSQL, Redis, RabbitMQ, and other necessary infrastructure services.

## Commit Message Convention

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification for our commit messages. 

Format: `<type>(<scope>): <subject>`

**Allowed `<type>` values:**
* `feat`: A new feature
* `fix`: A bug fix
* `docs`: Documentation only changes
* `style`: Changes that do not affect the meaning of the code (white-space, formatting, etc)
* `refactor`: A code change that neither fixes a bug nor adds a feature
* `perf`: A code change that improves performance
* `test`: Adding missing tests or correcting existing tests
* `chore`: Changes to the build process or auxiliary tools and libraries

## Pull Request Process

1. Ensure your code strictly adheres to the project's coding standards.
2. Update the README.md or Swagger documentation with details of changes to the interface, if applicable.
3. Your Pull Request must pass the GitHub Actions CI pipeline (Build, Test, SonarQube inspection).
4. You may merge the Pull Request in once you have the sign-off of at least one core developer.

Thank you for contributing! 🚀
