using Microsoft.AspNetCore.SignalR;
using NionPong.Api.Hubs;

namespace NionPong.Tests;

internal sealed class ThrowingHubContext : IHubContext<HitsHub>, IHubClients, IClientProxy
{
    public IHubClients Clients => this;
    public IGroupManager Groups => throw new NotSupportedException();
    public IClientProxy All => this;
    public IClientProxy AllExcept(IReadOnlyList<string> excludedConnectionIds) => this;
    public IClientProxy Client(string connectionId) => this;
    public IClientProxy Group(string groupName) => this;
    public IClientProxy GroupExcept(string groupName, IReadOnlyList<string> excludedConnectionIds) => this;
    public IClientProxy User(string userId) => this;
    public IClientProxy Users(IReadOnlyList<string> userIds) => this;
    IClientProxy IHubClients<IClientProxy>.Clients(IReadOnlyList<string> connectionIds) => this;
    IClientProxy IHubClients<IClientProxy>.Groups(IReadOnlyList<string> groupNames) => this;
    public Task SendCoreAsync(string method, object?[] args, CancellationToken cancellationToken = default) =>
        Task.FromException(new InvalidOperationException("hub down"));
}
