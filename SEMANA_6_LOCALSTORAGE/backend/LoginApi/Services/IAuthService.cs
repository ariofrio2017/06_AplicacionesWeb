using LoginApi.Models;

namespace LoginApi.Services;

public interface IAuthService
{
    DemoUser? ValidateCredentials(string username, string password);
    DemoUser? GetUserByUsername(string username);
}