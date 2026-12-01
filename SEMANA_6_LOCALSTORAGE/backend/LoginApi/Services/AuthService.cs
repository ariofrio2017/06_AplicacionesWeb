using System.Security.Cryptography;
using System.Text;
using LoginApi.Models;

namespace LoginApi.Services;

public class AuthService : IAuthService
{
    private readonly List<(string Username, byte[] PasswordHashBytes, string Role)> _users;

    public AuthService(IConfiguration configuration)
    {
        var configuredUsers = configuration.GetSection("AuthUsers").Get<List<DemoUser>>() ?? [];

        _users = configuredUsers
            .Where(u => !string.IsNullOrWhiteSpace(u.Username) && !string.IsNullOrWhiteSpace(u.Password))
            .Select(u => (
                Username: u.Username.Trim(),
                PasswordHashBytes: SHA256.HashData(Encoding.UTF8.GetBytes(u.Password.Trim())),
                Role: string.IsNullOrWhiteSpace(u.Role) ? "User" : u.Role.Trim()
            ))
            .ToList();
    }

    public DemoUser? ValidateCredentials(string username, string password)
    {
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
            return null;

        var matched = _users.FirstOrDefault(u =>
            string.Equals(u.Username, username.Trim(), StringComparison.OrdinalIgnoreCase));

        if (matched == default)
            return null;

        var incomingHashBytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));

        if (!CryptographicOperations.FixedTimeEquals(matched.PasswordHashBytes, incomingHashBytes))
            return null;

        return new DemoUser
        {
            Username = matched.Username,
            Role = matched.Role
        };
    }

    public DemoUser? GetUserByUsername(string username)
    {
        if (string.IsNullOrWhiteSpace(username))
            return null;

        var matched = _users.FirstOrDefault(u =>
            string.Equals(u.Username, username.Trim(), StringComparison.OrdinalIgnoreCase));

        if (matched == default)
            return null;

        return new DemoUser
        {
            Username = matched.Username,
            Role = matched.Role
        };
    }
}